"use client";

import * as React from "react";
import Link from "next/link";
import { Sparkles, Blocks, CreditCard, ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface Status {
  aiConnected: number;
  aiDefault: string | null;
  integrationsConnected: number;
  plan: string | null;
  used: number | null;
  limit: number | null;
}

function Tile({
  icon: Icon,
  label,
  value,
  hint,
  href,
  done,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  href: string;
  done: boolean;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-card/60 p-4 transition-colors hover:border-white/[0.12]"
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl border",
          done
            ? "border-origin/30 bg-origin/10 text-origin"
            : "border-white/10 bg-white/[0.03] text-muted-foreground"
        )}
      >
        <Icon className="size-[1.1rem]" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 truncate text-sm font-medium text-foreground">{value}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>
      </div>
      <ArrowRight className="size-4 shrink-0 text-muted-foreground/0 transition-colors group-hover:text-muted-foreground" />
    </Link>
  );
}

export function DashboardStatus() {
  const [status, setStatus] = React.useState<Status | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const [a, i, b] = await Promise.all([
          fetch("/api/ai-providers"),
          fetch("/api/integrations"),
          fetch("/api/billing/usage"),
        ]);
        const ai = a.ok ? await a.json() : { providers: [] };
        const integ = i.ok ? await i.json() : { connections: [] };
        const bill = b.ok ? await b.json() : {};
        const connectedAi = (ai.providers ?? []).filter(
          (p: { status: string }) => p.status === "connected"
        );
        const def =
          connectedAi.find((p: { is_default: boolean }) => p.is_default) ??
          connectedAi[0];
        setStatus({
          aiConnected: connectedAi.length,
          aiDefault: def?.provider ?? null,
          integrationsConnected: (integ.connections ?? []).filter(
            (c: { status: string }) => c.status === "connected"
          ).length,
          plan: bill.plan ?? null,
          used: bill.used ?? null,
          limit: bill.limit ?? null,
        });
      } catch {
        setStatus({
          aiConnected: 0,
          aiDefault: null,
          integrationsConnected: 0,
          plan: null,
          used: null,
          limit: null,
        });
      }
    })();
  }, []);

  if (!status) {
    return (
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[4.75rem] w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-3">
      <Tile
        icon={Sparkles}
        label="AI provider"
        value={status.aiConnected > 0 ? `${status.aiDefault ?? "Connected"}` : "Not set up"}
        hint={
          status.aiConnected > 0
            ? `${status.aiConnected} connected`
            : "Bring your own key →"
        }
        href="/ai-providers"
        done={status.aiConnected > 0}
      />
      <Tile
        icon={Blocks}
        label="Integrations"
        value={
          status.integrationsConnected > 0
            ? `${status.integrationsConnected} connected`
            : "None connected"
        }
        hint={status.integrationsConnected > 0 ? "Manage connectors" : "Connect a service →"}
        href="/integrations"
        done={status.integrationsConnected > 0}
      />
      <Tile
        icon={CreditCard}
        label="Plan"
        value={status.plan ? status.plan[0].toUpperCase() + status.plan.slice(1) : "Free"}
        hint={
          status.limit != null
            ? `${status.used ?? 0} / ${status.limit} credits used`
            : "Manage billing"
        }
        href="/settings"
        done
      />
    </div>
  );
}
