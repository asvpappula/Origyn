"use client";

import { TextReveal } from "@/components/landing/fx/text-reveal";

export function Manifesto() {
  return (
    <section className="container py-24 md:py-40">
      <TextReveal
        text="Most AI tools stop at a pretty prototype. Origyn keeps going until the app is secure, tested, and ready to charge real customers."
        className="mx-auto max-w-4xl text-balance text-2xl font-semibold leading-snug tracking-tight text-foreground sm:text-3xl md:text-4xl md:leading-[1.25]"
      />
    </section>
  );
}
