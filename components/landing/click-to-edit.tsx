"use client";

import { MousePointerClick, Sparkles, Command } from "lucide-react";
import { SectionHeading } from "@/components/landing/fx/section-heading";
import { Appear } from "@/components/landing/fx/appear";
import { BezelCard } from "@/components/landing/fx/bezel-card";
import { Spotlight } from "@/components/landing/fx/spotlight";
import { TiltCard } from "@/components/landing/fx/tilt-card";

const commands = [
  "Make this hero more premium",
  "Add a pricing toggle",
  "Use a darker theme",
  "Feel like a YC-backed SaaS",
  "Add animations",
  "Make it mobile friendly",
];

export function ClickToEdit() {
  return (
    <section className="container py-24 md:py-32">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <SectionHeading
          align="left"
          eyebrow="Click-to-edit"
          title={
            <>
              Edit by pointing and{" "}
              <span className="font-serif italic text-gradient-origin">talking</span>
            </>
          }
          subtitle="No code, no design tools. Click any section in the live preview, say what you want, and Origyn changes just that part. Every edit is a checkpoint, so one click puts it back."
        />

        <Appear>
          <TiltCard max={5}>
            <Spotlight className="rounded-[1.75rem]">
              <BezelCard innerClassName="p-6">
                <div className="relative rounded-xl border-2 border-dashed border-origin/50 p-6 text-center">
                  <span className="absolute -top-2.5 left-4 rounded bg-origin px-2 py-0.5 text-[10px] font-medium text-origin-foreground">
                    Pricing · selected
                  </span>
                  <MousePointerClick className="mx-auto mb-2 size-5 text-origin" strokeWidth={1.5} />
                  <p className="text-sm font-medium text-foreground">
                    Simple, honest pricing
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Click any block to start editing it
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {commands.map((c) => (
                    <span
                      key={c}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {c}
                    </span>
                  ))}
                </div>

                <div className="glass mt-4 flex items-center gap-2 rounded-full px-4 py-2.5">
                  <Sparkles className="size-4 text-origin" strokeWidth={1.5} />
                  <span className="text-xs text-muted-foreground">
                    Describe a change…
                  </span>
                  <kbd className="ml-auto inline-flex items-center gap-0.5 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    <Command className="size-2.5" strokeWidth={1.5} />⏎
                  </kbd>
                </div>
              </BezelCard>
            </Spotlight>
          </TiltCard>
        </Appear>
      </div>
    </section>
  );
}
