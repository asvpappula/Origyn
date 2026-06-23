"use client";

import { Check } from "lucide-react";
import { SectionHeading } from "@/components/landing/fx/section-heading";
import { Appear } from "@/components/landing/fx/appear";
import { BezelCard } from "@/components/landing/fx/bezel-card";
import { TiltCard } from "@/components/landing/fx/tilt-card";
import { Spotlight } from "@/components/landing/fx/spotlight";

const categories = [
  { label: "Auth & route protection", value: 100 },
  { label: "Payments (Stripe)", value: 100 },
  { label: "Database security (RLS)", value: 95 },
  { label: "Accessibility", value: 88 },
  { label: "Performance", value: 84 },
  { label: "Mobile responsive", value: 72 },
];

const points = [
  "Real user flows, run against the services you actually connected",
  "Checks for security, accessibility, performance, and broken links",
  "An honest score: a skipped check never counts as a pass",
  "Fixes written in plain language, not a wall of red warnings",
];

export function Readiness() {
  return (
    <section id="readiness" className="container py-24 md:py-32">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Production readiness"
            title={
              <>
                Know it&apos;s ready before you{" "}
                <span className="font-serif italic text-gradient-origin">ship it</span>
              </>
            }
            subtitle="Origyn builds your app, then checks it. Every project gets a readiness score from real tests, so you launch knowing it works instead of hoping it does."
          />
          <Appear delay={0.1}>
            <ul className="mt-7 space-y-3.5">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-origin/15 text-origin">
                    <Check className="size-3" strokeWidth={2} />
                  </span>
                  <span className="text-sm text-foreground/85">{p}</span>
                </li>
              ))}
            </ul>
          </Appear>
        </div>

        <Appear delay={0.05}>
          <TiltCard max={5}>
            <Spotlight className="rounded-[1.75rem]">
              <BezelCard className="border-glow" innerClassName="p-6">
                <div className="mb-6 flex items-end justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-6xl font-semibold tabular-nums text-gradient-origin">
                        92
                      </span>
                      <span className="text-lg text-muted-foreground">/ 100</span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-foreground">
                      Brewline is production-ready
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      12 checks passed · 1 to review · 0 blockers
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/12 px-2.5 py-1 text-[11px] font-medium text-success">
                    <Check className="size-3" strokeWidth={2.5} /> Verified
                  </span>
                </div>
                <div className="space-y-3">
                  {categories.map((c) => (
                    <div key={c.label}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-foreground/80">{c.label}</span>
                        <span className="font-mono tabular-nums text-muted-foreground">
                          {c.value}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-origin"
                          style={{ width: `${c.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </BezelCard>
            </Spotlight>
          </TiltCard>
        </Appear>
      </div>
    </section>
  );
}
