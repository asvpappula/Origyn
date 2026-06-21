"use client";

import * as React from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function CreditMeter() {
  const [state, setState] = React.useState<{
    remaining: number;
    limit: number;
    plan: string;
  } | null>(null);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch("/api/billing/usage");
      if (res.ok) {
        const d = await res.json();
        setState({ remaining: d.remaining, limit: d.limit, plan: d.plan });
      }
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    if (!isSupabaseConfigured()) return;
    load();
    const onUsage = () => load();
    window.addEventListener("origyn:usage", onUsage);
    return () => window.removeEventListener("origyn:usage", onUsage);
  }, [load]);

  if (!isSupabaseConfigured() || !state) return null;
  const low = state.remaining <= Math.max(5, Math.round(state.limit * 0.1));

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href="/pricing"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs transition-colors",
            low
              ? "border-warning/40 bg-warning/10 text-warning"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          <Zap className="size-3.5" />
          <span className="font-mono tabular">{state.remaining}</span>
        </Link>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {state.remaining} of {state.limit} AI credits left · {state.plan} plan
      </TooltipContent>
    </Tooltip>
  );
}
