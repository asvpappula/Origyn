"use client";

import * as React from "react";
import Link from "next/link";
import {
  CreditCard,
  ArrowUpRight,
  Loader2,
  Sparkles,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import { getPlan, type PlanId } from "@/lib/billing/plans";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ComingSoon } from "@/components/shell/coming-soon";

interface UsageResponse {
  plan: PlanId;
  used: number;
  limit: number;
  remaining: number;
  configured: boolean;
}

export function BillingClient() {
  const [usage, setUsage] = React.useState<UsageResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [managing, setManaging] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const r = await fetch("/api/billing/usage");
        if (!r.ok) throw new Error("usage_failed");
        const data = (await r.json()) as UsageResponse;
        if (active) setUsage(data);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const manageBilling = async () => {
    setManaging(true);
    try {
      const r = await fetch("/api/billing/portal", { method: "POST" });
      if (r.ok) {
        const d = await r.json();
        if (d.url) {
          window.location.href = d.url;
          return;
        }
      }
      toast.message("Billing isn't connected yet", {
        description:
          "Stripe will be enabled soon — your plan and credits already work.",
      });
    } catch {
      toast.error("Could not open billing");
    } finally {
      setManaging(false);
    }
  };

  if (loading) {
    return (
      <div className="container max-w-2xl space-y-5 py-8 md:py-10">
        <Header />
        <div className="animate-pulse space-y-4 rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6">
          <div className="h-5 w-32 rounded-md bg-white/[0.06]" />
          <div className="h-2 w-full rounded-full bg-white/[0.06]" />
          <div className="h-4 w-24 rounded-md bg-white/[0.06]" />
          <div className="h-9 w-36 rounded-xl bg-white/[0.06]" />
        </div>
      </div>
    );
  }

  // Unconfigured (no Supabase/Stripe) or a hard error → honest placeholder.
  if (error || !usage || !usage.configured) {
    return (
      <ComingSoon
        status="needs_setup"
        icon={CreditCard}
        eyebrow="Billing"
        title="Billing isn't configured yet"
        description="Connect Stripe and Supabase to manage your subscription and invoices here. Your plan and AI credits already work in the meantime."
        actions={[
          { label: "View plans", href: "/pricing", primary: true },
          { label: "Settings", href: "/settings" },
        ]}
      />
    );
  }

  const plan = getPlan(usage.plan);
  const pct = usage.limit
    ? Math.min(100, Math.round((usage.used / usage.limit) * 100))
    : 0;

  return (
    <div className="container max-w-2xl space-y-5 py-8 md:py-10">
      <Header />

      {/* Current plan + credits */}
      <section className="rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
              <CreditCard className="size-4" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Current plan
              </h2>
              <p className="text-xs text-muted-foreground">{plan.tagline}</p>
            </div>
          </div>
          <Badge variant="origin">{plan.name}</Badge>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              AI credits used this period
            </span>
            <span className="font-mono tabular-nums text-foreground">
              {usage.used} / {usage.limit}
            </span>
          </div>
          <Progress value={pct} />
          <p className="mt-1.5 text-xs text-muted-foreground">
            {usage.remaining.toLocaleString()} credits left.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={manageBilling}
            disabled={managing}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-origin px-4 text-sm font-medium text-origin-foreground transition-all hover:shadow-glow disabled:opacity-50"
          >
            {managing && <Loader2 className="size-3.5 animate-spin" />}
            Manage billing
          </button>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-origin"
          >
            View plans <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </section>

      {/* Quick links — usage detail + BYOK to reduce credit use */}
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/usage"
          className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-card/60 p-4 transition-colors hover:border-white/[0.12]"
        >
          <span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-origin">
            <CreditCard className="size-[1.1rem]" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">Usage detail</p>
            <p className="text-xs text-muted-foreground">
              Track credits across the period
            </p>
          </div>
        </Link>
        <Link
          href="/ai-providers"
          className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-card/60 p-4 transition-colors hover:border-white/[0.12]"
        >
          <span className="grid size-9 place-items-center rounded-xl border border-origin/30 bg-origin/10 text-origin">
            <Sparkles className="size-[1.1rem]" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">Bring your own key</p>
            <p className="text-xs text-muted-foreground">
              Use your own AI key to save credits
            </p>
          </div>
        </Link>
      </div>

      <p className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-xs text-muted-foreground">
        <KeyRound className="mt-px size-3.5 shrink-0 text-origin" />
        Payments are processed securely by Stripe. Origyn never stores your card
        details.
      </p>
    </div>
  );
}

function Header() {
  return (
    <header>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Billing
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Manage your plan, credits, and payment method.
      </p>
    </header>
  );
}
