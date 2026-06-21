# Origyn — Executable Product Spec (MVP)

> Scoped to the wedge: **one golden stack, one archetype (subscription SaaS), one mode.** An AI coding agent should be able to start building from this. Everything here is MVP unless marked `[V1+]`.

---

## 0. Product in one paragraph

A founder describes a SaaS idea. Origyn plans a trimmed MVP, generates production-grade code on a fixed golden stack into the founder's own GitHub repo, has the founder connect their own Supabase / Stripe / Resend / Vercel accounts, **verifies those integrations live**, runs a generated test suite and security checks, produces a **Production-Readiness Report with a score**, gives a live preview with chat-and-click editing, and deploys to the founder's Vercel with one click. Every change is versioned and reversible.

The golden stack (fixed for MVP, not user-selectable):
**Next.js (App Router) + TypeScript + Tailwind + shadcn/ui · Supabase (Postgres + Auth + Storage + RLS) · Stripe (subscriptions) · Resend (email) · Vercel (hosting) · GitHub (source).**

---

## 1. Primary user & jobs-to-be-done

**User:** semi-technical solo founder building a subscription SaaS.

**Jobs:**
1. Turn my idea into a real, scoped MVP I can charge for.
2. Get working code I own, on a stack I can trust, without hand-wiring auth/payments/deploy.
3. Know — with evidence — that it actually works and is safe before I show a customer.
4. Change things by describing them, and not have the app rot as it grows.
5. Ship it live.

---

## 2. User stories (with acceptance criteria)

### Epic A — Onboarding & project creation
- **A1.** As a founder, I can sign up and create a project by describing my idea in plain language.
  - *AC:* Given a 1–3 sentence idea, the system creates a project and returns a draft MVP plan within the planning step. Empty/garbage input is rejected with a helpful prompt, not a crash.
- **A2.** As a founder, I can review and edit the AI's MVP plan before any code is generated.
  - *AC:* The plan shows scope (features in/out), screens, and a data model. I can remove features and regenerate. Nothing is generated until I approve.

### Epic B — Connectors & permissions
- **B1.** As a founder, I can connect my own GitHub, Supabase, Stripe, Resend, and Vercel via OAuth/secure key entry.
  - *AC:* Each connector shows a clear state: `not connected → connecting → connected → verified`. Required scopes are requested with a plain-English reason. Credentials are encrypted at rest; never shown to the client after entry.
- **B2.** As a founder, I see a required-connector checklist and cannot deploy until required ones are `verified`.
  - *AC:* Deploy is disabled with an explanation listing exactly which connectors are missing or unverified.
- **B3.** As a founder, if a connection is wrong (bad key, missing scope, wrong account), I get a specific, fixable error.
  - *AC:* Errors name the problem and the fix ("This Stripe key is a live key; switch to a test key for verification" / "GitHub token lacks `repo` scope").

### Epic C — Generation
- **C1.** As a founder, Origyn generates a complete app on the golden stack into my GitHub repo.
  - *AC:* A new repo (or branch) is created in my account, with a runnable Next.js app, migrations, seed data, env template, and a README. The app builds clean.
- **C2.** As a founder, generation is transparent — I can see what's being built and why.
  - *AC:* A live activity log shows planning → schema → routes → UI → tests, with file-level results. Failures are surfaced, not hidden.

### Epic D — Live preview & editing
- **D1.** As a founder, I get a live preview of my app.
  - *AC:* Preview boots within the sandbox/preview deployment and renders the real app with seed data. Boot failures show logs + a plain-English cause.
- **D2.** As a founder, I can click an element in the preview and describe a change in chat.
  - *AC:* Clicking selects the nearest mapped component and shows its source location. My chat instruction edits the right file(s); the preview updates; the change is a new version.
- **D3.** As a founder, my changes don't silently break other things.
  - *AC:* After each change, the test + readiness suite re-runs in the background; regressions are flagged before I move on. `[V1+]` full background auto-run; MVP can run on demand + on deploy.

### Epic E — Verification (the core)
- **E1.** As a founder, Origyn proves my payment flow works.
  - *AC:* A scripted run executes signup → start subscription (Stripe test mode) → webhook received → DB updated → access granted. The report shows pass/fail with a recording/trace and the actual webhook event id.
- **E2.** As a founder, Origyn proves my auth actually protects things.
  - *AC:* A check confirms an unauthenticated request to a protected route is rejected, and an authenticated one succeeds. RLS is verified by attempting cross-tenant data access and confirming it's denied.
- **E3.** As a founder, Origyn proves email and storage work.
  - *AC:* A real test email sends via Resend and is confirmed accepted; a file upload to Supabase Storage succeeds and returns a working signed URL.
- **E4.** As a founder, I get a Production-Readiness Report with a score.
  - *AC:* Report aggregates: integration checks, test results, security checks, performance budget, accessibility, broken-link scan. Score is 0–100 with category breakdowns and an explicit "human must verify" list. The score never reads 100 if any check failed or was skipped.

### Epic F — Deploy, version, rollback
- **F1.** As a founder, I can deploy to my Vercel in one click once readiness gates pass.
  - *AC:* Deploy is gated on required connectors `verified` and no failing security checks. On success I get a live URL. On failure I get logs + cause + a safe state (previous deploy still live).
- **F2.** As a founder, every change is versioned and I can roll back in one click.
  - *AC:* Each generation/edit is a git commit with a readable message. Rollback restores code state and offers to redeploy. Rollback never destroys forward history.

### Epic G — Understand & fix
- **G1.** As a founder, when something errors, I get a plain-English explanation and a proposed fix.
  - *AC:* Runtime/build/test errors are summarized in plain language with a one-click "apply suggested fix" that becomes a normal reviewable change.

---

## 3. Screens & pages

1. **Landing / sign-in** — value prop is the readiness proof, not generation. OAuth sign-in.
2. **Dashboard / projects** — list of projects with their readiness score and deploy status. Empty state = "Describe your idea" CTA.
3. **New project — Idea** — large text input + examples; optional clarifying questions.
4. **Plan review** — editable MVP plan: features (toggle in/out), screens list, data model preview. "Generate" CTA.
5. **Connectors** — required checklist with per-connector state, scope explanations, verify buttons.
6. **Build / activity** — live generation log, file tree, per-step status.
7. **Workspace (the main screen)** — split view: live **Preview** (with click-to-select) on one side, **Chat** on the other; tabs for Code, Tests, **Readiness**, Logs, Versions.
8. **Readiness Report** — the signature screen: score, category breakdowns, evidence (recordings/traces), "human must verify" list, re-run button.
9. **Deploy** — gates, target (user's Vercel), domain, deploy button, live URL, history.
10. **Versions / history** — timeline of changes, diff view, one-click rollback.
11. **Settings** — account, connected services, billing, danger zone.

---

## 4. Core flows

### 4.1 Idea → live app (happy path)
`Sign in → Describe idea → Review & trim plan → Connect required services → Verify connectors → Generate → Preview boots → (edit via chat/click) → Run readiness → Score passes gates → Deploy → Live URL.`

### 4.2 Edit loop
`Click element OR type instruction → AI locates source → applies edit → preview hot-updates → new version committed → readiness re-runs (on demand/MVP, background/V1+) → regressions flagged.`

### 4.3 Verification run
`Trigger readiness → spin scripted flows against connected test-mode services → collect evidence → run test suite → run security & a11y & link checks → compute score → render report.`

### 4.4 Rollback
`Open Versions → pick a prior version → preview diff → Roll back → (optional) redeploy → forward history preserved.`

---

## 5. Edge cases (must be handled, not hoped away)

- **Vague/abusive/empty idea input** → ask one clarifying question; never generate garbage; content-filter abusive prompts.
- **Founder trims the plan to nothing** → block generation, explain minimum viable scope.
- **Connector connected but wrong mode** (Stripe live key during verification) → block, explain, offer test mode.
- **Connector scope insufficient** → name the missing scope and the consequence.
- **Connector revoked mid-project** → mark unverified, block deploy, prompt reconnect.
- **Generation partially fails** (one route won't build) → keep the good, surface the broken with cause, offer retry on just that unit; never leave a half-broken repo silently.
- **Preview won't boot** → show logs + cause; never a blank spinner forever (hard timeout + explanation).
- **Edit targets an ambiguous element** → ask which of N candidates, or show the mapped source and confirm.
- **Edit breaks the build** → catch before committing as "applied"; show the failure; offer auto-fix or revert.
- **Readiness check can't run** (e.g., Stripe not connected) → mark that category `not verified` (never silently pass); score reflects it.
- **Webhook never arrives** within timeout → fail the payment check with the likely cause (endpoint not registered / wrong secret), not a generic error.
- **Deploy fails** → previous deployment stays live; show cause; nothing left in a broken public state.
- **Rollback after schema migration** → warn that DB state may not match; offer migration-aware rollback or guidance. (MVP: warn clearly. `[V1+]`: migration-aware.)
- **Concurrent edits / double-submit** → last-write-wins with version safety; no lost-update without a warning.
- **Token/credit exhausted mid-generation** → pause cleanly at a committed state; never corrupt the repo.
- **Long idea / huge plan** → respect model context limits; chunk generation; keep the app coherent across chunks.

---

## 6. Functional requirements (MVP cut)

- Single golden stack; **no stack picker.**
- Single archetype assumptions baked into planning (auth + subscription + multi-tenant data + a core CRUD domain + a basic dashboard).
- All generated code lands in the **user's** GitHub; all services are the **user's** accounts.
- Verification runs against **test-mode** services only; production keys are never used for destructive checks.
- Readiness score is honest: any failed or skipped check caps the score; 100 is unreachable with an open gap.
- Every state-changing action is versioned (git commit) and reversible.
- Plain-English everywhere a non-engineer will read it; raw logs available on demand for the technical.

## 7. Non-functional requirements

- **Security:** credentials encrypted at rest (envelope encryption), least-privilege scopes, never exposed to the browser post-entry, full audit log. Generated apps default to enforced RLS and server-side secret handling.
- **Reliability:** generation and deploy are resumable; no action leaves the repo or a live deployment in a broken state.
- **Performance:** preview boot target < ~20s on warm sandbox; readiness run target a few minutes, with progress.
- **Transparency:** the user can always see what the AI did, in which file, and undo it.
- **Cost control:** model tiering + caching; per-project token budget visible to the user.

## 8. Acceptance criteria for "MVP done"

1. A new user can go idea → deployed live SaaS on the golden stack in one sitting, owning the repo and accounts.
2. The deployed app can take a real test-mode Stripe subscription, and the Readiness Report proves it with evidence.
3. Auth + RLS are verified to actually protect data (demonstrated cross-tenant denial).
4. At least one generated test suite runs and reports pass/fail; a deliberately introduced regression is caught.
5. Click-to-select + chat edit changes the correct source and updates preview, as a reversible version.
6. Rollback restores a prior version cleanly.
7. The readiness score is provably honest (skipping Stripe verification cannot yield 100).
8. No flow ever leaves the user's repo or public deployment broken without a clear, recoverable error.

## 9. Explicitly out of scope for MVP

Stack picker · multiple archetypes · the design-generator suite (palette/brand/typography/screenshot-to-component/inspiration board) · dual founder/dev modes · mobile apps · self-healing/monitoring · A/B testing · multi-provider AI selection · marketplace. See `01-STRATEGY` §8–9.
