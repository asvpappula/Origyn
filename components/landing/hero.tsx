"use client";

import {
  Sparkles,
  ArrowDown,
  MousePointerClick,
  ShieldCheck,
  Check,
  Github,
  Triangle,
  Palette,
  Command,
} from "lucide-react";
import { Appear, AppearGroup, AppearItem } from "@/components/landing/fx/appear";
import { BezelCard } from "@/components/landing/fx/bezel-card";
import { TiltCard } from "@/components/landing/fx/tilt-card";
import { Spotlight } from "@/components/landing/fx/spotlight";
import { MagneticButton } from "@/components/landing/fx/magnetic-button";

function HeroPreview() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
        <span className="size-2.5 rounded-full bg-danger/60" />
        <span className="size-2.5 rounded-full bg-warning/60" />
        <span className="size-2.5 rounded-full bg-success/60" />
        <span className="ml-2 font-mono text-[11px] text-muted-foreground">
          origyn · brewline / landing
        </span>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
          <Check className="size-3" strokeWidth={2} /> Verified
        </span>
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden p-6">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative w-full max-w-sm text-center">
          <div className="relative rounded-2xl border-2 border-dashed border-origin/50 p-7">
            <span className="absolute -top-2.5 left-4 rounded bg-origin px-2 py-0.5 text-[10px] font-medium text-origin-foreground">
              Hero
            </span>
            <p className="text-balance text-lg font-semibold text-foreground">
              Coffee you&apos;ll actually love
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Single-origin, tuned to your taste.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <span className="rounded-full bg-origin px-3 py-1 text-[11px] font-medium text-origin-foreground">
                Start free
              </span>
              <span className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-foreground">
                Book a demo
              </span>
            </div>
          </div>
        </div>
        <div className="glass absolute bottom-4 left-1/2 flex w-[min(92%,400px)] -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 shadow-elevated">
          <Sparkles className="size-4 text-origin" strokeWidth={1.5} />
          <span className="truncate text-xs text-foreground">
            Make this feel like a YC-backed SaaS
          </span>
          <kbd className="ml-auto inline-flex items-center gap-0.5 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            <Command className="size-2.5" strokeWidth={1.5} />⏎
          </kbd>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="container relative pb-12 pt-10 md:pb-20 md:pt-16">
      <Appear immediate className="mx-auto max-w-3xl text-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <Sparkles className="size-3 text-origin" strokeWidth={1.5} />
          Idea → production-ready app
        </span>
        <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Build the app behind your{" "}
          <span className="font-serif italic text-gradient-origin">idea</span>.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Describe what you want to build. Origyn designs it, writes the code,
          wires up the database, and checks that it&apos;s secure and ready for
          real users. What you get is an app you can actually ship, not a demo
          that falls apart the second someone clicks the wrong button.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton href="/sign-up" size="lg">
            Start free
          </MagneticButton>
          <MagneticButton href="/#how" variant="glass" size="lg" icon={false}>
            <span className="inline-flex items-center gap-2">
              See how it works
              <ArrowDown className="size-4" strokeWidth={1.5} />
            </span>
          </MagneticButton>
        </div>
        <p className="mt-5 text-xs text-muted-foreground">
          No credit card · Your code, your accounts, no lock-in
        </p>
      </Appear>

      {/* Bento */}
      <div className="mt-14 space-y-3">
        <AppearGroup className="grid gap-3 lg:grid-cols-3">
          <AppearItem className="lg:col-span-2">
            <TiltCard max={5}>
              <Spotlight className="rounded-[1.75rem]">
                <BezelCard className="border-glow h-full min-h-[380px] lg:min-h-[440px]">
                  <HeroPreview />
                </BezelCard>
              </Spotlight>
            </TiltCard>
          </AppearItem>

          <AppearItem className="flex flex-col gap-3">
            <BezelCard className="flex-1" innerClassName="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">
                  Launch readiness
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
                  <Check className="size-3" strokeWidth={2.5} /> Verified
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-semibold tabular-nums text-foreground">
                  92
                </span>
                <span className="text-xs text-muted-foreground">/ 100 ready</span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-origin"
                  style={{ width: "92%" }}
                />
              </div>
              <div className="mt-4 space-y-1.5">
                {["Auth protects routes", "Stripe wired & tested", "Row-level security"].map(
                  (c) => (
                    <div key={c} className="flex items-center gap-2 text-xs text-foreground/85">
                      <span className="size-1.5 rounded-full bg-success" />
                      {c}
                    </div>
                  )
                )}
              </div>
            </BezelCard>

            <BezelCard className="flex-1" innerClassName="flex flex-col justify-between gap-3 p-5">
              <div className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-origin">
                <MousePointerClick className="size-5" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Click anything. Ask AI.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Select a section, tell it what you want, and the preview
                  updates while you watch.
                </p>
              </div>
            </BezelCard>
          </AppearItem>
        </AppearGroup>

        <AppearGroup className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AppearItem>
            <BezelCard className="h-full" innerClassName="p-5">
              <div className="mb-3 flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-origin">
                <Palette className="size-5" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium text-foreground">
                Try a few directions
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Generate several takes on any screen and keep the one you like.
              </p>
              <div className="mt-4 flex gap-1.5">
                {["#00c281", "#7c8cf8", "#635bff", "#f97316"].map((c) => (
                  <span
                    key={c}
                    className="h-6 flex-1 rounded-md ring-1 ring-white/10"
                    style={{ background: c }}
                  />
                ))}
              </div>
            </BezelCard>
          </AppearItem>

          <AppearItem>
            <BezelCard className="h-full" innerClassName="p-5">
              <div className="mb-3 flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-origin">
                <ShieldCheck className="size-5" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium text-foreground">Yours to own</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Real code in your GitHub, deploys to your Vercel. No lock-in.
              </p>
              <div className="mt-4 flex items-center gap-2 text-muted-foreground">
                <Github className="size-5" strokeWidth={1.5} />
                <Triangle className="size-4" strokeWidth={1.5} />
                <span className="text-xs">Export any time</span>
              </div>
            </BezelCard>
          </AppearItem>

          <AppearItem className="sm:col-span-2 lg:col-span-1">
            <BezelCard className="h-full" innerClassName="flex h-full flex-col justify-center p-5">
              <p className="font-serif text-4xl italic text-gradient-origin">
                minutes
              </p>
              <p className="mt-1 text-sm text-foreground">not months</p>
              <p className="mt-2 text-xs text-muted-foreground">
                A sentence goes in; a real, clickable app comes out.
              </p>
            </BezelCard>
          </AppearItem>
        </AppearGroup>
      </div>
    </section>
  );
}
