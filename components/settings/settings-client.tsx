"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, User, LogOut, ArrowUpRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getPlan, type PlanId } from "@/lib/billing/plans";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";

export function SettingsClient() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const [usage, setUsage] = React.useState<{
    plan: PlanId;
    used: number;
    limit: number;
    remaining: number;
  } | null>(null);
  const [managing, setManaging] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      if (
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("checkout") === "success"
      ) {
        try {
          await fetch("/api/billing/sync", { method: "POST" });
        } catch {
          // ignore
        }
        toast.success("You're upgraded!", { description: "Your new plan is active." });
        window.history.replaceState({}, "", "/settings");
      }
      try {
        const r = await fetch("/api/billing/usage");
        if (r.ok) setUsage(await r.json());
      } catch {
        // ignore
      }
    })();
  }, []);

  const plan = usage ? getPlan(usage.plan) : null;
  const pct =
    usage && usage.limit ? Math.min(100, Math.round((usage.used / usage.limit) * 100)) : 0;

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
        description: "Stripe will be enabled soon — your plan and credits already work.",
      });
    } catch {
      toast.error("Could not open billing");
    } finally {
      setManaging(false);
    }
  };

  const onSignOut = async () => {
    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      await createClient().auth.signOut();
    }
    signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="container max-w-3xl space-y-6 py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your account and plan.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="size-4" /> Account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} email={user?.email} className="size-12 text-sm" />
            <div>
              <p className="font-medium text-foreground">{user?.name ?? "Founder"}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="size-4" /> Plan &amp; billing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">Current plan</span>
              {plan && <Badge variant="origin">{plan.name}</Badge>}
            </div>
            <Button asChild size="sm">
              <Link href="/pricing">
                View plans <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          </div>
          {usage && (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">AI credits used this period</span>
                <span className="font-mono tabular text-foreground">
                  {usage.used} / {usage.limit}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-origin" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {usage.remaining} credits left.
              </p>
            </div>
          )}
          <Button variant="outline" size="sm" onClick={manageBilling} disabled={managing}>
            {managing && <Loader2 className="size-3.5 animate-spin" />}
            Manage billing
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center justify-between py-4">
          <div>
            <p className="text-sm font-medium text-foreground">Sign out</p>
            <p className="text-xs text-muted-foreground">End your session on this device.</p>
          </div>
          <Button variant="outline" size="sm" onClick={onSignOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
