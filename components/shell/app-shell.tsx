"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AppHeader } from "@/components/shell/app-header";
import { Logo } from "@/components/brand/logo";
import { useAuthStore } from "@/lib/store/auth-store";
import { useHydrated } from "@/lib/store/use-hydrated";

/**
 * Client guard + chrome for the authed area. The mock session is NOT security
 * (TODO(security): enforce on the server with real auth). It only routes the
 * UX; no private data sits behind it yet.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const authReady = useAuthStore((s) => s.authReady);
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const ready = hydrated && authReady;

  React.useEffect(() => {
    if (ready && !user) router.replace("/sign-in");
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Logo />
          <Loader2 className="size-4 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}
