# Origyn — Known Gaps (Honest Status)

> Branch: `origyn-dashboard-product-upgrade` · Last updated: 2026-06-23
> Single source of truth for what is real, what is faked, what needs credentials, and what is not built. Update this as work lands — never claim done what isn't.

## Legend
✅ real/wired · ⚠️ partial · 🟡 honest "coming soon" · ❌ fake success (bug) · ⬜ not built · 🔑 needs credentials

## 1. Genuine fakes — ✅ ALL RESOLVED this branch
| Status | Item | File | Resolution |
|---|---|---|---|
| ✅ | BYOK keys now drive generation | `lib/ai/provider.ts` | Real Anthropic/OpenAI/Groq/Gemini providers; `resolveActiveProvider()` decrypts the user's key (or workspace env key); `/api/ai/{plan,edit}` use it and set `simulated:true` only on labeled fallback |
| ✅ | Editor GitHub deploy | `components/editor/panels/deploy-panel.tsx` | Fake `setTimeout` removed; truthful "connected" (when real) + push shown as not-yet-wired, no fake success |
| ✅ | Editor Vercel deploy | `components/editor/panels/deploy-panel.tsx` | Fake removed; honest "Coming soon" + link to Integrations |
| ✅ | New-project connector "connect" | `components/new-project/new-project-flow.tsx` | Fake removed; routes to real `/integrations`; connectors marked "planned" not "connected" |
| ✅ | Readiness re-run delay | `components/editor/panels/readiness-panel.tsx` | Cosmetic `setTimeout` removed; real computation kept |
| ✅ | Code export relabeled | `components/editor/panels/deploy-panel.tsx` | "Export project JSON" + note that real source export is coming |
| ✅ | Simulated output now labeled | `lib/ai/client.ts`, `ai-chat-panel.tsx`, `new-project-flow.tsx` | "Simulated" badge in editor chat + honest alert in new-project plan when no AI key configured |

> Verified: `grep setTimeout components/editor/panels components/new-project` → no matches.

## 2. Needs credentials / env to function (not fake — just unconfigured)
| 🔑 | Service | Env vars | Effect when missing |
|---|---|---|---|
| 🔑 | Encryption (BYOK + connector secrets) | `ORIGYN_ENCRYPTION_KEY` (base64, 32 bytes) | BYOK/connector save disabled; UI must say "encryption not configured" |
| 🔑 | Supabase (auth + data) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `DATABASE_URL` | Falls back to mock auth + localStorage (dev only; unsafe for prod) |
| 🔑 | GitHub OAuth | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Connect button shows setup instructions, not fake success |
| 🔑 | Stripe billing | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, price IDs | Checkout/portal show honest "billing not configured" |
| 🔑 | Resend email | `RESEND_API_KEY` (or user BYO key) | Email connector stays not_connected |
| 🔑 | Workspace AI (optional) | `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` / `GROQ_API_KEY` / `GOOGLE_API_KEY` | Without these AND without user BYOK, generation uses labeled simulation |

## 3. Honest "coming soon" connectors (UI + docs, no backend yet — by design)
🟡 Vercel · Stripe (connector card; billing API separate) · Slack · Snowflake · AWS — shown with setup docs, no fake connect. Brief also wants: Resend ✅, plus optional Clerk/Neon/PlanetScale/PostHog/Sentry (⬜).

## 4. Required pieces — status this branch
- ✅ **Groq** AI provider (registry + key test + real provider; models `llama-3.3-70b-versatile`, `llama-3.1-8b-instant`, `mixtral-8x7b-32768`).
- ✅ Real connector **brand logos** via `simple-icons` (`components/brand/connector-logo.tsx`): Supabase, Stripe, Resend, Vercel, GitHub, Anthropic/Claude, Gemini, Snowflake, OpenRouter, Clerk/Neon/PlanetScale/PostHog/Sentry. ⚠️ OpenAI, Groq, AWS, Slack, xAI fall back to letter marks (not in simple-icons v16 — trademark-restricted; honest fallback, not fake).
- ✅ **Launch Passport** standalone report (`/launch-passport`) — real checks, pass/warn/fail/coming-soon/unknown, per-check "Fix this" links.
- ✅ **Connector Health Center** (`/connectors`) — live status, real test action, summary tiles.
- ✅ **Founder/Builder mode** toggle (`lib/store/preferences-store.ts` + `components/shell/mode-toggle.tsx`) — persisted; changes sidebar nav. ⚠️ Deeper per-mode layouts (dashboard/editor density) are a follow-up.
- ✅ **Project detail page** with tabs (`/project/[id]`): Overview/Builder/Database/Auth/Billing/Connectors/Deploy/Launch Passport.
- ✅ shadcn primitives: `select, popover, alert, accordion, command, sheet, table` + `stone` neutral ramp.
- ⚠️ **Launch Checklist** — present as readiness checks + deploy-panel env/launch toggles + the Passport; not yet a single persisted standalone checklist surface.
- ⚠️ **Production Issue Fixer** — every failing check has a real "Fix this" link to the correct route; auto-generated/auto-applied fixes are NOT built (needs the provider layer + safe-apply UX).
- ⬜ **App Blueprint** editable spec — not built this branch.
- ⬜ **AI Model Router** (per-task provider/model selection UI) — not built; per-user provider resolution IS done (the user's default provider drives generation).

## 5. Settings — status
- ✅ Notifications/email (real persist → Supabase metadata or localStorage) · ✅ Env-var guide (read-only reference table) · ✅ Export projects (real JSON download) + clear-local-data (real, typed confirm).
- ⚠️ Security — still no password change / 2FA / session management (shows current auth method only).
- ⬜ Team/workspace — still single-user. ⚠️ Account deletion remains the honest support-email flow (no self-serve purge endpoint — not faked).

## 6. Architecture notes / debt
- **Two data sources:** Drizzle schema `lib/db/schema.ts` is `TODO(db)` / not live; live data via `lib/db/sql/*.sql` + Supabase `user_state` + Zustand. Decision deferred (keep working store this pass; migrate later). Do not destabilize persistence.
- **No dedicated `projects`/`profiles` tables** in the live path (projects live in `user_state`).
- **Mock auth fallback** `lib/store/auth-store.ts:8` `TODO(security)` — must be unreachable in prod.
- **Single-user model** — no real multi-tenant workspace yet.

## 7. Resolved this branch
- **Wave A:** real BYOK generation + Groq; removed all fake-success paths; 7 shadcn primitives + `stone` ramp.
- **Wave B:** Launch Passport; Connector Health Center; simulated-flag surfaced in UI.
- **Wave C:** real brand logos (simple-icons); project detail page w/ tabs; settings sections (notifications / env-guide / data); 6-stage onboarding with persisted progress; sidebar restructured + Founder/Builder toggle.
- **Wave D:** comprehensive `.env.example` (incl. `ORIGYN_ENCRYPTION_KEY`, Groq); docs updated honestly.
- **Build gates:** `npm run typecheck` ✅ · `npm run lint` ✅ · `npm run build` ✅ (32 routes).
