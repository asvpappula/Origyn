"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  PenLine,
  Wand2,
  Boxes,
  MousePointerClick,
  Palette,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/landing/fx/section-heading";
import { Appear } from "@/components/landing/fx/appear";

const steps: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: PenLine, title: "Describe your idea", body: "Tell Origyn what you want to build. One sentence is enough. No spec, no brief." },
  { icon: Wand2, title: "Origyn sharpens it", body: "It tightens the concept, works out who it's actually for, scopes a first version, and picks the stack." },
  { icon: Boxes, title: "A real app appears", body: "Real pages and a real data model, with UI that looks designed, not generated." },
  { icon: MousePointerClick, title: "Edit it live", body: "Click any section and tell the AI what to change. The preview updates while you watch." },
  { icon: Palette, title: "Make it yours", body: "Try a few design directions. Set your brand colors and fonts. Keep the one you like." },
  { icon: ShieldCheck, title: "Ship with confidence", body: "It runs the security, mobile, and launch checks, then ships to your own Vercel." },
];

export function HowItWorks() {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.65", "end 0.85"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="how" className="container py-24 md:py-36">
      <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:h-fit">
          <SectionHeading
            align="left"
            eyebrow="How Origyn works"
            title={
              <>
                From idea to{" "}
                <span className="font-serif italic text-gradient-origin">shipped</span>,
                in one flow
              </>
            }
            subtitle="No jumping between tools. Origyn takes your idea from a sentence to a deployed, verified app, and you stay in control the whole way."
          />
        </div>

        <div ref={ref} className="relative pl-16">
          <div className="absolute bottom-3 left-[1.625rem] top-3 w-px bg-white/[0.08]" />
          <motion.div
            style={{ scaleY }}
            className="absolute bottom-3 left-[1.625rem] top-3 w-px origin-top bg-origin/70"
          />
          <div className="space-y-10">
            {steps.map((s, i) => (
              <Appear key={s.title} delay={i * 0.02} className="relative">
                <span className="absolute -left-16 top-0 grid size-[3.25rem] place-items-center rounded-2xl border border-white/10 bg-card/80 text-origin bezel-highlight">
                  <s.icon className="size-5" strokeWidth={1.5} />
                </span>
                <div className="pt-1.5">
                  <div className="mb-1 flex items-center gap-2.5">
                    <span className="font-mono text-xs text-muted-foreground">
                      0{i + 1}
                    </span>
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">
                      {s.title}
                    </h3>
                  </div>
                  <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                    {s.body}
                  </p>
                </div>
              </Appear>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
