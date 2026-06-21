"use client";

import { Sparkles } from "lucide-react";
import { Appear } from "@/components/landing/fx/appear";
import { MagneticButton } from "@/components/landing/fx/magnetic-button";

export function FinalCta() {
  return (
    <section className="container py-24 md:py-32">
      <Appear>
        <div className="border-aurora relative overflow-hidden rounded-[2rem]">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.06] bg-card/60 px-6 py-16 text-center md:py-24">
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-0 h-64 w-[42rem] max-w-full -translate-x-1/2 rounded-full bg-origin/20 blur-[130px]"
            />
            <div className="relative">
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                <Sparkles className="size-3 text-origin" strokeWidth={1.5} />
                Start building
              </span>
              <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl md:leading-[1.05]">
                Your idea deserves a{" "}
                <span className="font-serif italic text-gradient-origin">real app</span>
              </h2>
              <p className="mx-auto mt-4 max-w-md text-pretty text-muted-foreground">
                Build, edit, and check your whole app for free. You only pay
                when you&apos;re ready to put it in front of customers.
              </p>
              <div className="mt-9 flex justify-center">
                <MagneticButton href="/sign-up" size="lg">
                  Start free
                </MagneticButton>
              </div>
              <p className="mt-5 text-xs text-muted-foreground">
                Free plan · Pro from $25/mo · No credit card to start
              </p>
            </div>
          </div>
        </div>
      </Appear>
    </section>
  );
}
