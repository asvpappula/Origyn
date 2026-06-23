"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  Cpu,
  Database,
  CreditCard,
  Mail,
  Cloud,
  Github,
  ShieldCheck,
  KeyRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { AI_PROVIDERS, CONNECTORS } from "@/lib/integrations/registry";

export function OptionCard({
  icon: Icon,
  iconText,
  label,
  description,
  selected,
  disabled,
  badge,
  onClick,
}: {
  icon?: LucideIcon;
  /** 1–2 char fallback shown in the icon box when no icon is given (e.g. brand initials). */
  iconText?: string;
  label: string;
  description?: string;
  selected: boolean;
  disabled?: boolean;
  /** Optional trailing badge (e.g. "Coming soon", "Built in"). */
  badge?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        disabled
          ? "cursor-not-allowed border-border bg-card opacity-60"
          : selected
            ? "border-origin bg-origin/5 shadow-glow"
            : "border-border bg-card hover:border-origin/40 hover:bg-accent/40"
      )}
    >
      {(Icon || iconText) && (
        <div
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-lg border text-xs font-semibold uppercase transition-colors",
            selected
              ? "border-origin/40 bg-origin/10 text-origin"
              : "border-border bg-background text-muted-foreground group-hover:text-foreground"
          )}
        >
          {Icon ? <Icon className="size-5" /> : iconText}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-sm font-medium text-foreground">{label}</p>
          {badge}
        </div>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {!disabled && (
        <span
          className={cn(
            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-all",
            selected ? "border-origin bg-origin text-origin-foreground" : "border-border"
          )}
        >
          {selected && <Check className="size-3" />}
        </span>
      )}
    </button>
  );
}

/* ── Shared onboarding step pieces ────────────────────────────────────────── */

/** Title + subtitle heading reused across onboarding steps. */
export function StepHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

/** The golden stack — informational only. Real setup happens in Connectors. */
const stackItems: { id: string; label: string; description: string; icon: LucideIcon }[] = [
  { id: "supabase", label: "Supabase", description: "Postgres, Auth, and storage.", icon: Database },
  { id: "stripe", label: "Stripe", description: "Payments and subscriptions.", icon: CreditCard },
  { id: "resend", label: "Resend", description: "Transactional email.", icon: Mail },
  { id: "vercel", label: "Vercel", description: "Deploy and host.", icon: Cloud },
  { id: "github", label: "GitHub", description: "Version control for your code.", icon: Github },
  { id: "ai", label: "AI provider", description: "Bring your own model key.", icon: Cpu },
];

/** Step 3 — golden stack checklist (interest only, nothing is provisioned). */
export function StackStep({
  selected,
  toggle,
}: {
  selected: string[];
  toggle: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      <StepHeading
        title="Your golden stack"
        subtitle="The hardened defaults every Origyn app is built on. Mark what interests you — you'll wire these up for real later in Connectors."
      />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {stackItems.map((s) => (
          <OptionCard
            key={s.id}
            icon={s.icon}
            label={s.label}
            description={s.description}
            selected={selected.includes(s.id)}
            onClick={() => toggle(s.id)}
          />
        ))}
      </div>
      <Alert variant="info">
        <ShieldCheck />
        <AlertDescription>
          Nothing is connected here. This just notes your interest — real, secure
          connections happen in{" "}
          <Link href="/connectors" className="font-medium text-info underline-offset-2 hover:underline">
            Connectors
          </Link>{" "}
          when you&apos;re ready.
        </AlertDescription>
      </Alert>
    </div>
  );
}

/** Step 4 — AI provider interest. NO keys are collected here (BYOK lives in
 *  the secure /ai-providers flow); skipping means labeled simulation mode. */
export function AiStep({
  selected,
  toggle,
}: {
  selected: string[];
  toggle: (id: string) => void;
}) {
  // Surface the headline providers from the registry (OpenAI, Claude, Gemini,
  // Groq). We reference real registry metadata but collect NO keys here.
  const featured = AI_PROVIDERS.filter((p) =>
    ["openai", "anthropic", "google", "groq"].includes(p.id)
  );
  return (
    <div className="space-y-5">
      <StepHeading
        title="Pick your AI brain"
        subtitle="Origyn generates with your own model key (BYOK). Tell us which you're leaning toward — you can change it anytime."
      />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {featured.map((p) => (
          <OptionCard
            key={p.id}
            icon={Cpu}
            label={p.name}
            description={p.blurb}
            selected={selected.includes(p.id)}
            onClick={() => toggle(p.id)}
          />
        ))}
      </div>
      <Alert variant="warning">
        <KeyRound />
        <AlertDescription>
          You can skip this. Without a key, AI generation runs in a clearly{" "}
          <span className="font-medium text-foreground">labeled simulation mode</span>.
          Keys are never entered here — add them securely anytime in{" "}
          <Link href="/ai-providers" className="font-medium text-warning underline-offset-2 hover:underline">
            AI Providers
          </Link>
          .
        </AlertDescription>
      </Alert>
    </div>
  );
}

/** Step 5 — connector interest with honest availability (no fake "connected";
 *  coming_soon disabled, workspace marked "Built in"). */
export function ConnectorsStep({
  selected,
  toggle,
}: {
  selected: string[];
  toggle: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      <StepHeading
        title="Plan your connectors"
        subtitle="Pick the services this project will use. Selecting one just notes it — real connection happens in Connectors."
      />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {CONNECTORS.map((c) => {
          const comingSoon = c.availability === "coming_soon";
          const workspace = c.availability === "workspace";
          return (
            <OptionCard
              key={c.id}
              iconText={c.name.slice(0, 2)}
              label={c.name}
              description={c.blurb}
              selected={selected.includes(c.id)}
              disabled={comingSoon}
              badge={
                comingSoon ? (
                  <Badge variant="muted" className="px-1.5 py-0">Coming soon</Badge>
                ) : workspace ? (
                  <Badge variant="origin" className="px-1.5 py-0">Built in</Badge>
                ) : undefined
              }
              onClick={() => toggle(c.id)}
            />
          );
        })}
      </div>
      <Alert variant="info">
        <ShieldCheck />
        <AlertDescription>
          We never fake a connection. Connect for real — OAuth or verified API
          keys, encrypted at rest — in{" "}
          <Link href="/connectors" className="font-medium text-info underline-offset-2 hover:underline">
            Connectors
          </Link>{" "}
          after setup.
        </AlertDescription>
      </Alert>
    </div>
  );
}
