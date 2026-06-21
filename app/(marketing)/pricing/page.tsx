import type { Metadata } from "next";
import { Unlock, Code2, ShieldCheck, CalendarCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PricingTable } from "@/components/landing/pricing-table";
import { SectionHeading } from "@/components/landing/fx/section-heading";
import { Appear, AppearGroup, AppearItem } from "@/components/landing/fx/appear";
import { BezelCard } from "@/components/landing/fx/bezel-card";
import { MagneticButton } from "@/components/landing/fx/magnetic-button";
import { CREDIT_COST, TOPUPS } from "@/lib/billing/credits";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Start free. Upgrade when you're ready to deploy, take payments, and prove your app is production-ready.",
};

const trust: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Unlock,
    title: "No lock-in",
    body: "Leave whenever you want. Your projects and code come with you.",
  },
  {
    icon: Code2,
    title: "Export your code",
    body: "Real, readable code in your own GitHub. Hand it to a developer any time.",
  },
  {
    icon: ShieldCheck,
    title: "Secure connectors",
    body: "Keys and tokens are stored server-side and never touch the browser.",
  },
  {
    icon: CalendarCheck,
    title: "Cancel anytime",
    body: "One click in billing settings. You keep access until the period ends.",
  },
];

const creditExamples: [string, number][] = [
  ["Enhance an idea", CREDIT_COST.plan],
  ["Generate a full app", CREDIT_COST.generate],
  ["A chat or click edit", CREDIT_COST.edit],
  ["5 design variations", CREDIT_COST.variations],
  ["Run a readiness report", CREDIT_COST.readiness],
  ["A polish or brand fix", CREDIT_COST.polish],
];

const faqs: [string, string][] = [
  [
    "What counts as a credit?",
    "One credit is roughly one AI action — an edit is 1, a full app generation is 5. Credits reset at the start of each billing period.",
  ],
  [
    "What happens if I run out?",
    "Nothing breaks. You can top up credits any time, or upgrade your plan. We show you a clear prompt before you hit the wall.",
  ],
  [
    "Do I own my code?",
    "Yes. Origyn builds into your own GitHub and deploys to your own Vercel. Export clean code or hand it to a developer any time.",
  ],
  [
    "What happens when I deploy?",
    "Origyn pushes the code to your GitHub repo and ships it to your own Vercel project. You own the repo, the deployment, and the domain.",
  ],
  [
    "How are my keys and connectors handled?",
    "Your GitHub, Supabase, Stripe, and AI keys are encrypted and used server-side only. They never reach the browser, and you can revoke them any time.",
  ],
  [
    "Can I bring my own AI key?",
    "On Studio and Team, yes — connect your own Anthropic or OpenAI key and your AI usage is uncapped.",
  ],
  [
    "Can I cancel anytime?",
    "Yes. Cancel in one click from billing settings; you keep access until the end of the period.",
  ],
  [
    "Is there a free trial on paid plans?",
    "Pro and Studio include a 7-day trial. No charge until it ends, and you can cancel any time.",
  ],
];

export default function PricingPage() {
  return (
    <>
      {/* Hero */}
      <section className="container pt-16 md:pt-24">
        <SectionHeading
          immediate
          eyebrow="Pricing"
          title={
            <>
              Start free. Pay when you{" "}
              <span className="font-serif italic text-gradient-origin">ship</span>
              .
            </>
          }
          subtitle="Build and preview every idea for free. You only pay when you're ready to deploy, take payments, and prove your app is production-ready."
        />
      </section>

      {/* Plans */}
      <section className="container pb-16 pt-12 md:pb-24">
        <PricingTable />
      </section>

      {/* What's a credit */}
      <section className="container pb-16 md:pb-20">
        <Appear>
          <BezelCard innerClassName="p-6 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">
                  What&apos;s a credit?
                </h2>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                  One credit is roughly one AI action. Credits reset at the start
                  of each billing period, and you can top up any time.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">Top-ups</span>
                {TOPUPS.map((t) => (
                  <span
                    key={t.credits}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-foreground/85"
                  >
                    {t.credits} credits · ${t.price}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {creditExamples.map(([label, cost]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-3"
                >
                  <span className="text-sm text-foreground/85">{label}</span>
                  <span className="font-mono text-sm tabular-nums text-origin">
                    {cost} {cost === 1 ? "credit" : "credits"}
                  </span>
                </div>
              ))}
            </div>
          </BezelCard>
        </Appear>
      </section>

      {/* Trust band */}
      <section className="container pb-20 md:pb-28">
        <AppearGroup className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {trust.map((t) => (
            <AppearItem key={t.title} className="h-full">
              <BezelCard className="h-full" innerClassName="h-full p-5">
                <span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-origin">
                  <t.icon className="size-5" strokeWidth={1.5} />
                </span>
                <p className="mt-3 text-sm font-medium text-foreground">
                  {t.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {t.body}
                </p>
              </BezelCard>
            </AppearItem>
          ))}
        </AppearGroup>
      </section>

      {/* FAQ */}
      <section className="container pb-20 md:pb-28">
        <SectionHeading
          eyebrow="FAQ"
          title={
            <>
              Questions,{" "}
              <span className="font-serif italic text-gradient-origin">
                answered
              </span>
            </>
          }
        />
        <AppearGroup className="mx-auto mt-12 grid max-w-4xl gap-3 md:grid-cols-2">
          {faqs.map(([q, a]) => (
            <AppearItem key={q} className="h-full">
              <BezelCard className="h-full" innerClassName="h-full p-5 md:p-6">
                <h3 className="text-sm font-medium text-foreground">{q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {a}
                </p>
              </BezelCard>
            </AppearItem>
          ))}
        </AppearGroup>
      </section>

      {/* Closing CTA */}
      <section className="container pb-24 md:pb-32">
        <Appear>
          <BezelCard className="border-glow" innerClassName="relative overflow-hidden p-10 text-center md:p-16">
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-0 h-48 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-origin/20 blur-[120px]"
            />
            <div className="relative">
              <h2 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Build something worth charging for
              </h2>
              <p className="mx-auto mt-3 max-w-md text-pretty text-muted-foreground">
                Start on the free plan today. Upgrade the moment you&apos;re ready
                to put it in front of customers.
              </p>
              <div className="mt-8 flex justify-center">
                <MagneticButton href="/sign-up" size="lg">
                  Start building
                </MagneticButton>
              </div>
            </div>
          </BezelCard>
        </Appear>
      </section>
    </>
  );
}
