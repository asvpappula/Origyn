# Origyn — Build Plan & Launch Docs

---

## 1. First 10 build tasks (ordered to de-risk the hard part first)

The order matters. Most teams would build the pretty workspace first and discover months in that they can't actually verify a payment flow. Do the opposite: **prove the moat before the chrome.**

1. **Build the golden-stack reference app by hand.** A real subscription SaaS on Next.js + Supabase + Stripe + Resend + Vercel: auth, RLS, a subscription, one CRUD domain, a dashboard. This is your ground truth — what generated apps must match. Nothing else is meaningful until this exists.
2. **Build the live integration verification harness against that reference app.** Scripted, evidence-capturing runs: Stripe test subscription → webhook → DB update → access; auth-protects-route; RLS cross-tenant denial; Resend send; Storage upload. Capture recordings/traces. **If this works, you have the seed of the product. If it doesn't, stop and fix it.**
3. **Build the Readiness Suite + honest scoring** on top of #2: add generated/written tests, security checks (secrets-in-bundle scan, route-auth, dep audit), perf/a11y/link checks; compute the 0–100 score with the honesty rules (skipped = not verified, 100 unreachable with a gap). Render a first Readiness Report.
4. **Build the codegen pipeline to reproduce the reference app from a plan**, with the self-review pass (typecheck + build + adversarial AI review) before commit. Target: generate an app that passes the same Readiness Suite as the hand-built one.
5. **Connector service + encrypted vault + OAuth** for GitHub, Supabase, Stripe, Resend, Vercel, with live scope verification and the state machine. Push generated code to the user's GitHub.
6. **Ephemeral sandbox + live preview** (boot the repo, `next dev`, iframe) with the click-to-select source-mapping transform.
7. **Chat/click edit loop**: scoped diffs, build-before-commit, version on success, surface-and-revert on failure.
8. **One-click deploy to the user's Vercel** with readiness/connector gates + post-deploy health check; record deployment + readiness snapshot.
9. **Version history + one-click rollback** (git-backed, forward history preserved; migration-crossing warning).
10. **The workspace UI shell + onboarding flow + the Readiness Report screen as the hero**, wired to all of the above; plain-English errors throughout; account + billing.

Everything after this (PR mode, second stack, background re-verification, teams, the design-generator suite, archetypes) is post-MVP. See `01-STRATEGY` §9.

### Why this order
Tasks 1–4 prove the only thing that makes Origyn different. If they're hard or impossible, you learn it in weeks for cheap, not after building a beautiful editor. The strategy doc's whole thesis is verification-as-moat; this build order tests that thesis first.

---

## 2. Launch notes (template for the wedge launch)

**Headline:** Origyn — the AI builder that proves your SaaS can take money before you ship.

**What it does:** Describe your idea. Origyn builds it on a production-grade stack into your own GitHub, wires real Stripe billing, auth, and a database into your own accounts, and then *proves it works* — runs your live payment and auth flows, runs tests and security checks, and gives you a Production-Readiness score with the evidence. Deploy to your Vercel in one click.

**Who it's for:** Founders shipping a subscription SaaS who need it to actually work, not just look done.

**What makes it different:** Other builders sell speed to a prototype. Origyn sells proof it's ready for real customers. You own the code and the accounts — no lock-in.

**Lead the demo with:** the Readiness Report and a live test-mode subscription passing. Not the generation.

---

## 3. Changelog (seed)

```
## [0.1.0] — MVP wedge
### Added
- Idea → planned MVP → generated SaaS on the golden stack, into your GitHub
- Connector onboarding + live verification (GitHub, Supabase, Stripe, Resend, Vercel)
- Live integration verification with captured evidence (payments, auth, RLS, email, storage)
- Readiness Suite: generated tests, security/perf/a11y/link checks, honest 0–100 score
- Production-Readiness Report
- Live preview with click-to-select + chat-to-edit
- One-click deploy to your Vercel; version history + one-click rollback
- Plain-English logs and error explanations
```

---

## 4. User docs (outline to write at launch)

1. **Quickstart:** idea → deployed SaaS in one sitting.
2. **Connecting your services** (per connector: what scope, why, how to verify, common errors + fixes).
3. **Reading your Readiness Report** (what each category means, what the score certifies, what *you* still must check — set honest expectations here; this page protects the brand).
4. **Editing your app** (click-to-select, chat-to-edit, versions, rollback).
5. **Deploying & custom domains.**
6. **Owning your code** (your repo, your accounts, exporting/handing off to a developer).
7. **Security & your data** (what Origyn stores, how credentials are protected, what runs where).
8. **Billing & limits.**

---

## 5. Onboarding docs (in-product)

- First-run checklist tied to the connector ritual (each `verified` = a win).
- Contextual help on the Readiness Report (hover-explains every check).
- "What a human should still verify" is a permanent, honest section — never hidden, never faked empty.
- Escape-hatch doc: how to take your repo and hire a developer if you outgrow Origyn (this *builds* trust; don't bury it).

---

## 6. Definition of done for the MVP launch

Ties to `02-PRODUCT-SPEC` §8. You are ready to launch when a stranger can go idea → live SaaS that takes a real test-mode payment, with an honest Readiness Report proving auth/RLS/payments/email/storage, owning their own repo and accounts, and can edit + roll back safely — and no path leaves their repo or live site broken without a clear recovery. Until a deliberately-introduced payment or security bug is *caught by the report*, you are not done.
