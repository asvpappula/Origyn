"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Monitor,
  Tablet,
  Smartphone,
  Sparkles,
  Check,
  MousePointerClick,
} from "lucide-react";
import { SectionHeading } from "@/components/landing/fx/section-heading";
import { BezelCard } from "@/components/landing/fx/bezel-card";

const pages = ["Landing", "Dashboard", "Pricing", "Settings"];
const inspectorRows = ["Layout", "Typography", "Color", "Motion"];

function EditorMock() {
  return (
    <div className="overflow-hidden">
      {/* toolbar */}
      <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-danger/60" />
          <span className="size-2.5 rounded-full bg-warning/60" />
          <span className="size-2.5 rounded-full bg-success/60" />
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          brewline · landing
        </span>
        <div className="mx-auto flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-1">
          <span className="grid size-6 place-items-center rounded-md bg-white/10 text-foreground">
            <Monitor className="size-3.5" strokeWidth={1.5} />
          </span>
          <span className="grid size-6 place-items-center rounded-md text-muted-foreground">
            <Tablet className="size-3.5" strokeWidth={1.5} />
          </span>
          <span className="grid size-6 place-items-center rounded-md text-muted-foreground">
            <Smartphone className="size-3.5" strokeWidth={1.5} />
          </span>
        </div>
        <span className="rounded-full bg-origin px-2.5 py-1 text-[10px] font-medium text-origin-foreground">
          Deploy
        </span>
      </div>

      <div className="grid lg:grid-cols-[170px_1fr_220px]">
        {/* pages */}
        <div className="hidden border-r border-white/[0.06] p-3 lg:block">
          <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Pages
          </p>
          {pages.map((p, i) => (
            <div
              key={p}
              className={`mb-1 rounded-md px-2.5 py-1.5 text-xs ${
                i === 0 ? "bg-white/[0.06] text-foreground" : "text-muted-foreground"
              }`}
            >
              {p}
            </div>
          ))}
        </div>

        {/* preview */}
        <div className="relative min-h-[280px] p-6">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative grid h-full place-items-center">
            <div className="relative w-full max-w-xs rounded-xl border-2 border-dashed border-origin/60 p-6 text-center">
              <span className="absolute -top-2.5 left-4 rounded bg-origin px-2 py-0.5 text-[10px] font-medium text-origin-foreground">
                Hero · selected
              </span>
              <MousePointerClick className="mx-auto mb-2 size-5 text-origin" strokeWidth={1.5} />
              <p className="text-sm font-medium text-foreground">
                Brew coffee you actually love
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Selected · ready to edit
              </p>
            </div>
          </div>
        </div>

        {/* inspector */}
        <div className="hidden border-l border-white/[0.06] p-3 lg:block">
          <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Inspector
          </p>
          <div className="space-y-2.5">
            {inspectorRows.map((r) => (
              <div key={r}>
                <p className="mb-1 text-[11px] text-muted-foreground">{r}</p>
                <div className="h-7 rounded-md border border-white/[0.06] bg-white/[0.02]" />
              </div>
            ))}
            <div className="rounded-lg border border-origin/30 bg-origin/[0.06] p-2.5">
              <p className="text-[11px] font-medium text-origin-soft">AI suggestion</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Tighten the headline, lift the contrast.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EditorShowcase() {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [36, -36]);
  const floatA = useTransform(scrollYProgress, [0, 1], [28, -28]);
  const floatB = useTransform(scrollYProgress, [0, 1], [-22, 22]);

  return (
    <section id="editor" className="container py-24 md:py-32">
      <SectionHeading
        eyebrow="The editor"
        title={
          <>
            A canvas that{" "}
            <span className="font-serif italic text-gradient-origin">edits itself</span>
          </>
        }
        subtitle="Pages on the left, a live preview in the middle, an inspector and AI on the right. Click a section, say what you want, and it changes."
      />

      <div ref={ref} className="relative mt-14">
        <motion.div style={{ y }}>
          <BezelCard className="border-glow">
            <EditorMock />
          </BezelCard>
        </motion.div>

        <motion.div
          style={{ y: floatA }}
          className="glass absolute -left-4 top-1/4 hidden items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-elevated lg:flex"
        >
          <span className="grid size-8 place-items-center rounded-full bg-success/15 text-success">
            <Check className="size-4" strokeWidth={2} />
          </span>
          <div>
            <p className="text-xs font-medium text-foreground">Verified</p>
            <p className="text-[10px] text-muted-foreground">Readiness 92</p>
          </div>
        </motion.div>

        <motion.div
          style={{ y: floatB }}
          className="glass absolute -right-4 bottom-1/4 hidden items-center gap-2.5 rounded-2xl px-3.5 py-2.5 shadow-elevated lg:flex"
        >
          <Sparkles className="size-4 text-origin" strokeWidth={1.5} />
          <p className="text-xs text-foreground">“Make it feel like Linear”</p>
        </motion.div>
      </div>
    </section>
  );
}
