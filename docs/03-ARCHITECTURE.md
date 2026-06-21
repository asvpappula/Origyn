# Origyn — Technical Architecture (Eng + QA review)

> Two systems live here: **the Origyn platform** (what you build) and **the generated app** (what Origyn produces). Keep them separate in your head at all times.

---

## 1. The single most important architectural decision

**Do not build your own execution cloud.** Bolt/Replit spent enormous capital on sandboxed runtimes. You cannot win there and you don't need to. Instead:

- Generated apps run on the **user's own Vercel + Supabase**, in the **user's own GitHub repo**.
- The **live edit/preview loop** uses an **ephemeral sandbox** per project (E2B / Firecracker-class microVM or a WebContainer-class runtime) that boots the repo, runs `next dev`, and is torn down when idle.
- Origyn is an **orchestrator**, not a host. This decision saves your runway, removes lock-in (a trust feature), and makes "production-ready" credible because the app runs on real production infra the user controls.

---

## 2. Origyn platform — backend architecture

**Shape:** an API + a durable job/agent orchestrator. Codegen, verification, and deploy are long-running, multi-step, resumable workflows — they are the heart of the system, so model them as durable workflows from day one, not as request handlers.

- **API layer** — TypeScript (Next.js route handlers or a Node/Hono service). Auth, projects, connectors, billing, read models for the UI.
- **Orchestration / job engine** — durable workflow engine (Temporal, Inngest, or a well-modeled queue + state machine). Every generation, verification, and deploy is a workflow with steps, retries, and checkpoints. Resumability is a hard requirement (token exhaustion / crash mid-build must not corrupt state).
- **Agent runtime** — the codegen + review agents. Tiered models: a strong model for planning and hard code, cheaper models for boilerplate and sub-tasks. Tool-use against a virtual filesystem; outputs are diffs, not blobs.
- **Sandbox service** — provisions/boots/tears down ephemeral per-project environments for preview and verification.
- **Connector service** — OAuth flows, encrypted credential vault, scope verification, live integration checks.
- **Verification service** — runs the readiness suite (integration, tests, security, perf, a11y, links) and computes the score.
- **Datastore** — Postgres (platform data) + object storage (artifacts, build logs, recordings) + Redis (queues, cache, rate limits) + a secrets vault (KMS/Vault) for connector credentials.

### Codegen pipeline (the most important subsystem)
```
Idea → Plan (scope, screens, data model)  ── user approves ──▶
  Schema gen (Postgres + RLS policies + migrations)
  → API/route gen (typed, server-side secrets)
  → UI gen (Next.js + shadcn, mapped to source for click-edit)
  → Test gen (unit + the critical e2e flows)
  → Self-review pass (an AI reviewer + typecheck + lint + build)
  → Commit to user's repo
  → Verify (readiness suite)
```
Principles: generate against a **typed contract** (DB types → API types → UI props) so changes that break the contract fail fast. Generate **tests alongside code**, not after. Every step is idempotent and checkpointed. The self-review pass is where "production-ready" is earned or lost — typecheck + build + an adversarial AI review before anything is called done.

---

## 3. Origyn platform — frontend architecture

- **Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Radix.** Eat your own golden stack; it's the best proof.
- **State/data:** TanStack Query for server state; minimal global store (Zustand) for workspace UI state. Avoid heavy client state — most truth lives server-side.
- **Realtime:** the build/activity log, preview status, and verification progress stream over WebSocket/SSE.
- **The workspace** is the product's center of gravity: a split preview + chat with tabbed Code/Tests/Readiness/Logs/Versions. Treat it like an IDE shell — keyboard-first, fast, never a spinner without an explanation.
- **Preview frame:** the sandbox app renders in an iframe; an overlay handles click-to-select via a source-mapping layer (see §5).

---

## 4. Connector onboarding & permissions

### Flow
`Required checklist → connect (OAuth or secure key) → request least-privilege scopes with plain-English reasons → store encrypted → verify live → state = verified.`

### Per-connector
- **GitHub** — OAuth, `repo` scope; creates/pushes the app repo. Verify: can create a repo/branch and push.
- **Supabase** — project URL + service role key (server-only) + anon key; or Management API OAuth. Verify: can run a migration and a query; RLS togglable.
- **Stripe** — restricted API key (test mode for verification) + webhook secret; or Stripe Connect OAuth. Verify: create a test product/price, run a test subscription, receive the webhook.
- **Resend** — API key + a verified sending domain/from-address. Verify: send a test email, confirm accepted.
- **Vercel** — OAuth; link/create the project. Verify: trigger a preview deployment.

### Permissions model (platform)
- **Org → members** with roles: `owner`, `admin`, `editor`, `viewer`. (MVP can ship `owner` + `editor`; design the table for all four.)
- **Project access** scoped to org; per-member overrides `[V1+]`.
- **Connector credentials** scoped to the org/project, encrypted with envelope encryption (KMS-wrapped data keys), decrypted only inside the connector/verification services, never returned to the browser, every access audit-logged.
- **Generated-app permissions** are a separate concern: Origyn ships **enforced-RLS-by-default** templates and verifies them (see §8/§9).

---

## 5. Live preview & click-to-edit system

- **Boot:** ephemeral sandbox clones the repo, installs, runs `next dev`, exposes a URL rendered in an iframe in the workspace. Idle → torn down. Warm pool to hit the boot-time target.
- **Source mapping for click-to-edit:** during generation, annotate components with stable identifiers (a dev-only Babel/SWC transform injecting `data-origyn-id` → `{file, line, component}`). Clicking an element in the preview reads that attribute and resolves the exact source. This is the v0/Lovable inspector pattern; don't invent a new one.
- **Edit application:** the selected source location + the user's instruction go to the agent; it returns a scoped diff; build/typecheck runs in the sandbox; on green it hot-updates and commits a new version; on red it surfaces the failure and offers auto-fix or revert (never commits a broken "applied" state).
- **Chat-to-edit** uses the same path without a selection (the agent locates the target itself).

---

## 6. Testing & verification system (the QA lens — your moat)

Run as the **Readiness Suite**, producing the report and score. Categories:

1. **Automated tests (generated)** — unit tests for domain logic; component tests for key UI; **e2e for the critical flows** (signup, login, subscribe, access-gated feature) via Playwright in the sandbox.
2. **Integration verification (live, test-mode)** — the differentiator. Real runs against the user's connected services with captured evidence:
   - *Payments:* signup → Stripe test subscription → webhook received (assert event id) → DB updated → access granted. Record it.
   - *Auth:* unauthenticated request to protected route is rejected; authenticated succeeds.
   - *Data/RLS:* attempt cross-tenant read/write; assert denial.
   - *Email:* Resend test send accepted.
   - *Storage:* upload + signed-URL fetch.
3. **Security checks** — RLS enabled on every table with user data and enforced; no secrets in client bundles; auth on every server route that needs it; dependency vulnerability scan; security headers/CORS; basic input validation present on mutations.
4. **Performance checks** — Lighthouse/perf budget on key routes; bundle-size budget; obvious N+1 / unindexed-query flags.
5. **Accessibility checks** — axe pass on key screens; color-contrast; keyboard reachability of primary flows.
6. **Broken-link & asset checks** — crawl rendered routes; flag 404s, dead assets, broken images.
7. **Deployment checks** — clean production build; env vars present; migrations applied; health check green post-deploy.

**Scoring:** weighted 0–100 with per-category breakdown. **Honesty rules (non-negotiable):** a failed check fails its category; a skipped check (service not connected) marks the category `not verified` and caps the total; 100 is unreachable with any open gap; the report always lists what a human still must verify. This honesty is the product, not a disclaimer.

---

## 7. Deployment, rollback, and GitHub workflow

### Deployment
- Target = user's Vercel project, gated on required connectors `verified` + no failing security checks.
- Pipeline: production build in sandbox/CI → run migrations against the user's Supabase (forward-only, reviewed) → deploy to Vercel → post-deploy health check → record deployment + readiness snapshot.
- Failure leaves the previous deployment live; surface logs + cause.

### Rollback
- **Code:** git-backed; every generation/edit is a commit; rollback = checkout a prior version + offer redeploy; forward history preserved (revert, not reset).
- **Data:** schema changes are the hard part. MVP: warn clearly when a rollback crosses a migration. `[V1+]`: track migration ↔ commit pairing and generate down-migrations / migration-aware rollback. Never silently roll code back across an incompatible schema.

### GitHub PR workflow `[V1+ for full PR mode; MVP can push to a branch]`
- Default MVP: changes pushed to a working branch with readable commits.
- PR mode: each change set opens a PR with a description, the diff, and the **readiness report attached as the PR check** (green readiness = mergeable). Optional CI runs the suite on PR. This makes Origyn legible to any developer the founder later hires — a real trust and handoff feature.

---

## 8. Security checklist

**Platform**
- [ ] Connector credentials envelope-encrypted (KMS-wrapped keys); never in client; decrypt only in connector/verification services.
- [ ] Least-privilege scopes per connector; restricted keys where supported; test-mode for verification.
- [ ] Full audit log of credential access and state-changing actions.
- [ ] Tenant isolation in platform data (org-scoped queries; RLS on platform DB too).
- [ ] Rate limiting + abuse/content filtering on idea input and generation.
- [ ] Secrets never logged; build logs scrubbed before storage.
- [ ] SSRF/egress controls on the sandbox; sandbox network-isolated, non-persistent, least-privilege.
- [ ] Prompt-injection defenses: the agent treats repo/connector content as data, not instructions; tool-use is allowlisted.

**Generated app (verified, not assumed)**
- [ ] RLS enabled and enforced on all user-data tables; cross-tenant access denied (tested).
- [ ] Secrets server-side only; none in the client bundle (scanned).
- [ ] Auth enforced on every protected route (tested).
- [ ] Input validation on all mutations.
- [ ] Stripe webhook signature verified; idempotent handlers.
- [ ] Security headers, CORS locked down, cookies `httpOnly`/`secure`/`sameSite`.
- [ ] Dependencies scanned; no known-critical vulns shipped.

## 9. Production-readiness checklist (what the score certifies)

- [ ] Clean production build, no type errors.
- [ ] Critical e2e flows pass (signup, login, subscribe, gated access).
- [ ] Payments verified live (test mode) with evidence.
- [ ] Auth + RLS verified to actually protect data.
- [ ] Email + storage verified.
- [ ] Security checks pass (§8 generated-app list).
- [ ] Perf + a11y budgets met on key routes.
- [ ] No broken links/assets.
- [ ] Env vars present; migrations applied; post-deploy health green.
- [ ] Error tracking wired (`[V1+]` Sentry).
- [ ] "Human must verify" list generated and surfaced — and never empty by pretending.

---

## 10. Recommended default stack (the golden stack) & optional stacks

**Default (MVP, fixed):**
| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (App Router) + TS + Tailwind + shadcn/ui + Radix | Largest ecosystem, best AI-codegen training density, server components for secret safety |
| Backend | Next.js route handlers / server actions | One deployable, typed end-to-end |
| DB + Auth + Storage | Supabase (Postgres, Auth, Storage, RLS) | Real Postgres, RLS for verifiable security, batteries included |
| Payments | Stripe (subscriptions) | The standard; verifiable test mode + webhooks |
| Email | Resend | Simple, verifiable sends |
| Hosting | Vercel | First-class Next.js, preview deploys, user owns it |
| Source | GitHub | Ownership + handoff + PR workflow |
| Errors `[V1+]` | Sentry | Closes the loop to self-healing |

**Optional stacks — `[V2+]`, opened one at a time, each only when independently hardened and verified.** Candidates: Remix or Vite+React frontend; a dedicated API (Hono/Fastify) for teams that want a separate backend; Postgres via Neon/Planetscale; Clerk/Auth.js for auth; Paddle/Lemon Squeezy for merchant-of-record payments; Cloudflare/Fly hosting. **Reminder from strategy: every option you add multiplies the surface you must keep "production-ready." Optionality is a tax on the core promise. Add slowly, never for marketing.**

---

## 11. Build order implication

The riskiest, most differentiating subsystems are the **codegen self-review pass** and the **live integration verification**. Prototype those against a hand-written golden-stack reference app *before* building the pretty workspace UI. If you can't verify a Stripe subscription end-to-end against a real test account and prove it, you don't have a product yet — you have another prototype generator. See `02-PRODUCT-SPEC` §8 and the first-10-tasks list.
