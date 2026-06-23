"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AppSidebar, AppMobileBar } from "@/components/shell/app-sidebar";
import { TopBar } from "@/components/shell/top-bar";
import { ProductTour } from "@/components/tour/product-tour";
import { Logo } from "@/components/brand/logo";
import { useAuthStore } from "@/lib/store/auth-store";
import { useHydrated } from "@/lib/store/use-hydrated";

/**
 * Client guard + chrome for the authed area. The real auth boundary is the
 * server middleware (it redirects unauthenticated users and gates private API
 * routes); this guard only smooths the UX and renders the sidebar shell.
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
    <div className="flex min-h-dvh">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppMobileBar />
        <TopBar />
        <main className="flex-1">{children}</main>
      </div>
      <ProductTour />
    </div>
  );
}
