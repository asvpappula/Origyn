"use client";

import * as React from "react";
import Link from "next/link";
import { Gauge, ArrowRight, Sparkles, Loader2 } from "lucide-react";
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

export function UsageClient() {
  const [usage, setUsage] = React.useState<UsageResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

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

  if (loading) {
    return (
      <div className="container max-w-2xl space-y-5 py-8 md:py-10">
        <Header />
        <div className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-card/60 p-6 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-origin" />
          Loading usage…
        </div>
      </div>
    );
  }

  if (error || !usage || !usage.configured) {
    return (
      <ComingSoon
        status="needs_setup"
        icon={Gauge}
        eyebrow="Usage"
        title="Usage tracking isn't configured yet"
        description="Connect Supabase to see per-period AI credit usage for your account. Plan limits and credits still apply in the meantime."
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

      <section className="rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
              <Gauge className="size-4" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                AI credits
              </h2>
              <p className="text-xs text-muted-foreground">
                Resets monthly on your billing period.
              </p>
            </div>
          </div>
          <Badge variant="origin">{plan.name}</Badge>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Used this period</span>
            <span className="font-mono tabular-nums text-foreground">
              {usage.used} / {usage.limit}
            </span>
          </div>
          <Progress value={pct} />
        </div>

        {/* Stat grid */}
        <dl className="mt-5 grid grid-cols-3 gap-3">
          <Stat label="Used" value={usage.used.toLocaleString()} />
          <Stat label="Remaining" value={usage.remaining.toLocaleString()} />
          <Stat label="Limit" value={usage.limit.toLocaleString()} />
        </dl>
      </section>

      {/* Actions */}
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/billing"
          className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-card/60 p-4 transition-colors hover:border-white/[0.12]"
        >
          <span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-origin">
            <Gauge className="size-[1.1rem]" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">Manage billing</p>
            <p className="text-xs text-muted-foreground">
              Change plan or payment method
            </p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground" />
        </Link>
        <Link
          href="/ai-providers"
          className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-card/60 p-4 transition-colors hover:border-white/[0.12]"
        >
          <span className="grid size-9 place-items-center rounded-xl border border-origin/30 bg-origin/10 text-origin">
            <Sparkles className="size-[1.1rem]" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">
              Add your own AI key
            </p>
            <p className="text-xs text-muted-foreground">
              BYOK requests don&apos;t use your credits
            </p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground" />
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-mono text-lg tabular-nums text-foreground">
        {value}
      </dd>
    </div>
  );
}

function Header() {
  return (
    <header>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Usage
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Track your AI credit usage for this billing period.
      </p>
    </header>
  );
}
