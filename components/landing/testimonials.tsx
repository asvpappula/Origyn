"use client";

import { SectionHeading } from "@/components/landing/fx/section-heading";
import { AppearGroup, AppearItem } from "@/components/landing/fx/appear";
import { BezelCard } from "@/components/landing/fx/bezel-card";
import { Avatar } from "@/components/ui/avatar";

const testimonials = [
  {
    quote:
      "I went from a Notion doc to a live, paid product in a weekend. The readiness score is what gave me the confidence to actually charge customers.",
    name: "Maya Okafor",
    role: "Solo founder",
  },
  {
    quote:
      "First AI builder where the app didn't fall apart on the fifth change. Clicking a section and just telling it what I want feels like cheating.",
    name: "Daniel Reyes",
    role: "Indie hacker",
  },
  {
    quote:
      "We shipped our MVP without hiring a developer. Owning the GitHub repo and deploying to our own Vercel sealed the deal for me.",
    name: "Priya Nair",
    role: "Non-technical founder",
  },
];

export function Testimonials() {
  return (
    <section className="container py-24 md:py-32">
      <SectionHeading
        eyebrow="Loved by builders"
        title={
          <>
            Founders ship faster with{" "}
            <span className="font-serif italic text-gradient-origin">Origyn</span>
          </>
        }
      />

      <AppearGroup className="mt-14 grid gap-4 md:grid-cols-3">
        {testimonials.map((t) => (
          <AppearItem key={t.name}>
            <BezelCard className="h-full" innerClassName="flex h-full flex-col p-6">
              <p className="flex-1 text-pretty text-sm leading-relaxed text-foreground/90">
                “{t.quote}”
              </p>
              <div className="mt-6 flex items-center gap-3 border-t border-white/[0.06] pt-5">
                <Avatar name={t.name} className="size-9" />
                <div>
                  <p className="text-sm font-medium text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </BezelCard>
          </AppearItem>
        ))}
      </AppearGroup>
    </section>
  );
}
