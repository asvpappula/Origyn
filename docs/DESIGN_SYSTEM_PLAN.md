# Origyn — Design System Plan (Logged-In App)

> Branch: `origyn-dashboard-product-upgrade` · Date: 2026-06-23
> Builds on the existing system in `app/globals.css`, `tailwind.config.ts`, `components/ui/*`, and `docs/04-DESIGN-SYSTEM.md`.

## 1. Principle: refine, don't replace

The current palette is already premium and disciplined — warm ink/paper neutrals with a single **"origin" green** (`160 95% 30%`) used as a *signal* color. We keep this. The upgrade is about **selective use, neutral depth, and consistent states**, not new colors. Reference quality: Supabase, Linear, Vercel, Cursor.

**Banned (per `docs/04-DESIGN-SYSTEM.md`):** purple→blue gradients, glassmorphism everywhere, neon, emoji feature cards, generic centered SaaS layouts.

## 2. Tokens

### Keep
- Ink/paper: `--background 60 20% 98%` (light) / `240 6% 5%` (dark); `--foreground` near-black/off-white.
- **Origin green is the only decision color** — primary CTA, readiness fill, "verified/ready/passed" checks. Never decorative.
- Semantic: `--success 152 55% 38%`, `--warning 38 90% 42%`, `--danger 0 72% 48%`, `--info 212 70% 46%`.
- Radius `--radius: 0.7rem`. Shadows `.soft / .elevated / .glow` (glow = origin halo, sparing). Fonts: Geist Sans/Mono + Instrument Serif.

### Add — neutral depth ramp (`tailwind.config.ts`)
Today secondary/muted/accent all sit at ~93–94% gray; everything reads flat. Add a stone ramp for layered surfaces, borders, hover, and secondary text:
```
stone: 50 240 5% 98% · 100 95% · 200 88% (=border) · 300 78% · 400 65% · 500 50% · 600 40% · 700 28% · 800 18% · 900 10%
```
- Secondary text → stone-600 (light) / stone-300 (dark).
- Hover surfaces → stone-100 / stone-800.
- Card-on-card depth → background + `.soft`, nested uses stone-50/stone-900.

### Tune (premium feel)
- De-saturate warning + danger ~10–15% (less garish).
- Workspace line-height 1.3–1.4 (denser, instrument-like); keep tabular numerals for scores/metrics.

## 3. Components to add (`components/ui/`)

Present (18): button, card, badge, input, label, separator, tooltip, skeleton, sonner, switch, tabs, scroll-area, theme-toggle, dropdown-menu, dialog, avatar, textarea, progress.

Add (shadcn-on-Radix, match existing CVA conventions):
| Component | Why | Used by |
|---|---|---|
| `select` | Plan/model/provider pickers | AI Model Router, settings |
| `popover` | Inline info, filters | Connector cards, dashboard |
| `alert` | Inline status/errors/coming-soon | Settings, onboarding, passport |
| `accordion` | Readiness breakdown, settings groups | Launch Passport, settings |
| `command` (cmdk) | ⌘K command palette | Top bar |
| `sheet` | Mobile nav + slide-out panels | Sidebar (mobile), builder |
| `table` | Project lists, env vars, audit log | Connector Health, settings |

## 4. Shared patterns (consistency across the product)

- **Sidebar** (`components/shell/app-sidebar.tsx`): single nav for Projects · Builder · Connectors · Reports · Billing · Settings · Docs/Help. Active state = origin accent bar + stone-100 bg. Collapsible; mobile → `sheet`.
- **Top bar**: ⌘K command palette (search + actions), "New project" primary button, notifications/activity indicator, account menu (avatar dropdown).
- **Command palette actions**: navigate, create project, "Check production readiness", "Open Launch Passport", "Connect <service>", "Switch to Founder/Builder mode".
- **Project card**: name, status badge, last-updated, stack chips, readiness ring, connector dots, quick-actions menu. (Already strong in `project-card.tsx` — standardize spacing to 8px grid.)
- **Forms**: label + input + helper + inline error; primary/secondary footer; disabled-until-dirty save; never silent failures (toast on success/error).
- **Modals/dialogs**: title + description + body + footer (cancel/confirm); destructive = danger button + typed confirmation.
- **State trio (mandatory on every data surface)**:
  - *Loading* → `skeleton` matching final layout (not spinners-in-cards).
  - *Empty* → icon + one-line explanation + primary CTA (pattern: `components/dashboard/empty-state.tsx`).
  - *Error* → `alert` with cause + retry; never a fake success.
- **Status semantics (connectors/readiness)**: not_connected (stone) · connecting (info, pulsing) · connected (origin) · verified (origin + check) · error (danger) · needs_credentials (warning) · coming_soon (stone, muted, no primary action).

## 5. Founder Mode vs Builder Mode (visual language)
- **Founder Mode**: calm, spacious, outcome-first — roadmap, launch checklist, business settings, big readiness number. Fewer controls, more guidance.
- **Builder Mode**: dense, instrument-like — files/sections, logs, checks, technical controls (the existing editor). Tighter spacing, monospace where apt.
- Toggle in top bar; persist preference per user; same tokens, different density + information architecture.

## 6. Definition of done (design)
One connected product: consistent sidebar, top bar, command palette, cards, forms, modals, and the loading/empty/error trio everywhere. Origin green reserved for signal. No flat-gray soup. Landing ↔ app visually continuous.
