import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  Rocket,
  Plug,
  ShieldCheck,
  LifeBuoy,
  ArrowUpRight,
  Mail,
  RotateCcw,
} from "lucide-react";
import { RestartTourButton } from "@/components/help/help-client";

export const metadata: Metadata = {
  title: "Help & support",
  description:
    "Getting started, connectors and keys, Launch Passport, and how to reach the Origyn team.",
};

type HelpLink = { label: string; href: string; external?: boolean };

function HelpCard({
  icon: Icon,
  title,
  desc,
  links,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  links: HelpLink[];
}) {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            target={l.external ? "_blank" : undefined}
            rel={l.external ? "noopener noreferrer" : undefined}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-white/[0.07]"
          >
            {l.label}
            <ArrowUpRight className="size-3" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function HelpPage() {
  return (
    <div className="container max-w-3xl space-y-5 py-8 md:py-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Help &amp; support
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Guides, key setup, and how to reach us when you&apos;re stuck.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <HelpCard
          icon={Rocket}
          title="Getting started"
          desc="Describe your app, watch it build, then edit by clicking and chatting. New here? Start a project from the dashboard or replay the product tour below."
          links={[
            { label: "Go to dashboard", href: "/dashboard" },
            { label: "New project", href: "/new" },
          ]}
        />

        <HelpCard
          icon={Plug}
          title="Connectors & keys"
          desc="Connect GitHub, Vercel, and your own AI provider keys. Keys are encrypted on the server (AES-256-GCM) and never exposed to the browser. Bringing your own key also reduces credit use."
          links={[
            { label: "Connectors", href: "/connectors" },
            { label: "AI providers", href: "/ai-providers" },
            { label: "Integrations", href: "/integrations" },
          ]}
        />

        <HelpCard
          icon={ShieldCheck}
          title="Launch Passport"
          desc="An honest, evidence-backed production-readiness report. It checks auth, database, billing, email, env vars, deploy, and security — each with exact fix instructions before you ship."
          links={[{ label: "Open Launch Passport", href: "/launch-passport" }]}
        />

        <HelpCard
          icon={LifeBuoy}
          title="Contact support"
          desc="Hit a wall or found a bug? Email us and we'll get back within one business day. Include your project name and what you were trying to do."
          links={[
            {
              label: "Email support@origyn.app",
              href: "mailto:support@origyn.app?subject=Origyn%20support",
              external: true,
            },
          ]}
        />
      </div>

      {/* Restart product tour */}
      <section className="rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
              <RotateCcw className="size-4" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Restart product tour
              </h2>
              <p className="mt-0.5 max-w-md text-sm text-muted-foreground">
                Replay the guided walkthrough of Origyn from the dashboard.
              </p>
            </div>
          </div>
          <RestartTourButton />
        </div>
      </section>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Mail className="size-3.5 text-origin" />
        Prefer email? Reach us any time at{" "}
        <a
          href="mailto:support@origyn.app"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          support@origyn.app
        </a>
        .
      </p>
    </div>
  );
}
