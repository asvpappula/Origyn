# Origyn — Design System & UX (Design consultation + review)

> Goal: an award-worthy product interface, not another purple-gradient AI dashboard. The design must carry the brand promise — **trust, proof, craft** — in every pixel. If it looks like a generic AI wrapper, the "production-grade" claim dies on arrival.

---

## 1. Design thesis

Origyn means origin / genesis. The product takes a founder from nothing to something real and proven. The design language should feel like an **atelier crossed with an instrument panel**: editorial confidence on the outside, precision and evidence on the inside. The emotional target is *calm authority* — the feeling of a tool that knows what it's doing and shows its work.

Two surfaces, one family:
- **Marketing / onboarding** — editorial, spacious, high-contrast, confident. Poster, not document.
- **Workspace** — dense, fast, instrument-grade. An IDE that respects the founder.

**Anti-goals (banned):** purple→blue AI gradients, glassmorphism everywhere, neon-on-black "cyber," generic SaaS pastel, three-emoji feature cards, center-everything landing pages, spinner-without-explanation.

---

## 2. Visual identity

### Color
A restrained, high-contrast system with **one** decisive accent. Trust reads as restraint plus precision, not rainbow.

- **Ink** (near-black, warm): `#0E0E10` primary text / dark workspace base.
- **Paper** (warm off-white): `#FAFAF7` light surfaces.
- **Accent — "Origin" (a single confident signature color).** Pick one and commit; recommendation: a deep electric green-teal `#00C281` used *sparingly* and meaningfully — it is the color of the green check, the "verified" state, the readiness pass. The accent literally means "proven." Don't dilute it by using it for decoration.
- **State palette (semantic, muted, never garish):** verified/pass `#1FAE6B`, warning/attention `#D9911F`, fail/risk `#D64541`, info `#3B6FB0`.
- **Neutrals:** a 10-step warm-gray ramp for borders, surfaces, and text tiers. Borders are hairline and intentional, not boxes-everywhere.

Dark workspace, light marketing. The accent is the same in both; that consistency is the brand.

### Typography
Characterful but legible. Avoid Inter-as-default (it screams "AI starter").

- **Display / headlines:** a confident grotesque or a refined contemporary serif. Recommendation: a grotesque with personality (e.g., *Söhne*, *Neue Haas Grotesk*, or open alternative *Geist*/*General Sans*) for headlines; or a serif (*GT Sera*/*Reckless*-class) if you want editorial warmth. Pick one voice and own it.
- **UI / body:** a clean, dense, legible sans (Geist, Söhne, or Inter only if paired with a distinctive display face).
- **Mono:** a real engineering mono (Geist Mono / Berkeley Mono / JetBrains Mono) for code, logs, evidence, scores. Mono is part of the identity — it signals "real engineering."
- **Type scale:** modular, ~1.2–1.25 ratio; generous line-height in marketing, tight in the workspace. Numerals tabular for scores and metrics.

### Logo / mark
A mark suggesting origin/seed/genesis — a single confident geometric form, not an AI-sparkle. The "verified green" can live in the mark's active state.

---

## 3. Layout system

- **8px spacing grid**, 4px for dense controls. Consistency over cleverness.
- **Marketing:** 12-column, wide gutters, asymmetric editorial compositions, real whitespace. Lead with the readiness-proof visual, not a hero blob.
- **Workspace:** a stable app shell — left rail (projects/nav), top bar (project, deploy state, readiness score always visible), main split (Preview | Chat), tab strip (Code / Tests / **Readiness** / Logs / Versions). The **readiness score is persistent chrome** — it's the product's heartbeat, always on screen.
- **Density:** the workspace is information-dense by design; use hairline dividers, not heavy cards. The founder should feel they're flying a real instrument.

---

## 4. Component catalog plan

Build Origyn's own catalog on shadcn/ui + Radix primitives, themed to the identity. Priority components:

- **Score gauge / readiness meter** (signature component — 0–100, category breakdown, animated fill).
- **Evidence card** (a verified flow with its recording/trace; pass/fail with proof).
- **Connector chip** (state machine: not connected → connecting → connected → verified, with the green meaning earned).
- **Activity log stream** (live, monospace, file-level, calm not chaotic).
- **Diff / version timeline** (readable change history + rollback affordance).
- **Preview frame + select overlay** (click-to-select highlight, source breadcrumb).
- **Chat composer** (with element-context chips when something is selected).
- Plus the standard kit: buttons, inputs, tabs, dialogs, toasts, tables, empty states.

`[V2+]` the *generated-app* component catalog (app archetypes, UI variations) is a separate, later concern. MVP needs Origyn's own catalog excellent first.

---

## 5. Design system plan

- **Tokens:** color, type, space, radius, shadow, motion — as CSS variables / a Tailwind theme; single source of truth, themeable (dark workspace / light marketing).
- **Radius:** restrained (e.g., 6–8px); not pill-everything.
- **Shadow:** subtle, layered, physically plausible — never the default `box-shadow` glow. Elevation means meaning (a thing is interactive / floating), not decoration.
- **States for everything:** default / hover / active / focus-visible / disabled / loading / empty / error. Focus-visible is real (keyboard users matter; it's also an a11y score you'll certify).
- **Empty states are designed, not afterthoughts** — every empty state teaches the next action and reinforces the promise (e.g., the empty dashboard sells the readiness report).

---

## 6. Animation & motion plan

Motion is restrained, physical, and meaningful. It should feel like precision, not decoration.

- **Engine:** Framer Motion; spring physics over fixed easing for anything that moves spatially.
- **Principles:** purposeful (motion explains state change), fast (120–240ms for UI, longer only for hero moments), interruptible, and respectful of `prefers-reduced-motion`.
- **Signature motion moments (spend the budget here):**
  1. **The readiness fill** — when verification passes, the score gauge fills and the category checks resolve one by one. This is the product's "wow." Make it feel earned.
  2. **Connector verify** — the chip transitions to verified with a crisp, satisfying confirmation.
  3. **Generation stream** — the activity log and file tree populate with calm rhythm, not frantic flashing.
  4. **Click-to-select** — a precise highlight + source breadcrumb, instant.
- **Don't animate:** everything else. Stillness makes the few motions count.

---

## 7. Onboarding & first-run UX

The first session must end at a *proven* app, or the brand promise is unfelt.

- **Idea step:** one big, inviting input + 2–3 example ideas. Optional one clarifying question, never an interrogation.
- **Plan step:** show the trimmed MVP as something the founder *edits and owns* (toggle features), not a wall of AI text. This builds trust and scope discipline.
- **Connector step:** the checklist is a progress ritual — each `verified` is a small win with the green. Plain-English scope reasons. Never a raw OAuth dump.
- **The payoff:** the first Readiness Report. Design this like a product launch moment — it's the thing they'll screenshot and tweet. The whole onboarding exists to reach this screen.

---

## 8. Live preview editing UX

- Click an element → precise highlight + a breadcrumb ("Pricing → PlanCard → CTA button"). The founder always knows *what* they selected.
- A context chip appears in the chat composer; their instruction is scoped to that element.
- Applying a change shows a calm "applying → building → updated" micro-sequence, then the preview updates in place. On failure: a clear, non-scary explanation + "undo" / "try a fix."
- Every change is a version; the timeline is always one click away; rollback is never buried.
- The feeling to engineer: **safe to experiment.** Because everything is reversible and verified, the founder should feel free to poke at the app without fear — that safety is a designed emotion.

---

## 9. Design review — rating & what makes it a 10

**Rating of the design vision as briefed: 6.5 / 10.**

Why not higher: the brief lists ~25 design *features* (palette generator, brand kit, typography pairings, inspiration board, screenshot-to-component, "make it look like Stripe") but no *point of view*. A pile of generators is not a design system, and chasing "insane, premium" via feature count is exactly how products end up looking generic. Taste is subtraction, not accumulation.

What makes it a 10:
1. **One decisive identity** (the items above: warm ink/paper, a single earned green, a characterful type voice, mono as signal) instead of 25 generators. Own a look competitors can't copy by adding features.
2. **The readiness report as a design centerpiece** — make the proof beautiful. This is where craft becomes brand.
3. **Instrument-grade workspace density** that makes founders feel capable, not coddled.
4. **Designed states everywhere** — empty, loading, error, partial. The "production-grade" feeling lives in how you handle the unhappy paths.
5. **Restraint in motion** — a few earned, physical moments, silence elsewhere.
6. **Ruthless cut of the generator-suite** from the MVP (it's V2+), so the team's design energy goes into making *Origyn itself* unforgettable before it tries to generate beauty for others.

The fastest path to "award-worthy" is not more design features. It's one strong opinion, executed with discipline, with the readiness report as the hero. Build that, and the polish reads as inevitable.
