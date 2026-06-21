"use client";

import { KeyRound, Lock, ServerCog, GitFork } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/landing/fx/section-heading";
import { AppearGroup, AppearItem } from "@/components/landing/fx/appear";
import { BezelCard } from "@/components/landing/fx/bezel-card";
import { Spotlight } from "@/components/landing/fx/spotlight";

const trust: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: KeyRound, title: "Secrets stay server-side", body: "API keys and tokens never touch the browser. Env vars live where they belong." },
  { icon: Lock, title: "Secure by default", body: "Row-level security, protected routes, and validated inputs come built in, then get verified." },
  { icon: ServerCog, title: "Your accounts, your data", body: "Origyn builds into your GitHub, Supabase, and Vercel. We orchestrate; you own it." },
  { icon: GitFork, title: "No lock-in", body: "Export real, readable code any time. Hand it to a developer without throwing work away." },
];

export function Security() {
  return (
    <section id="security" className="container py-24 md:py-32">
      <SectionHeading
        eyebrow="Trust & security"
        title={
          <>
            Built to be trusted with{" "}
            <span className="font-serif italic text-gradient-origin">real customers</span>
          </>
        }
        subtitle="Looking good is the easy part. Origyn is built so the app you ship is safe to charge money on from day one."
      />

      <AppearGroup className="mt-14 grid gap-3 sm:grid-cols-2">
        {trust.map((t) => (
          <AppearItem key={t.title}>
            <Spotlight className="h-full rounded-[1.75rem]">
              <BezelCard className="h-full" innerClassName="flex h-full items-start gap-4 p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-origin">
                  <t.icon className="size-5" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-base font-medium text-foreground">{t.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {t.body}
                  </p>
                </div>
              </BezelCard>
            </Spotlight>
          </AppearItem>
        ))}
      </AppearGroup>
    </section>
  );
}
