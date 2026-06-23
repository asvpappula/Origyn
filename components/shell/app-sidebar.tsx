"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FolderKanban,
  Sparkles,
  Blocks,
  Settings,
  Plus,
  LifeBuoy,
  LogOut,
  ShieldCheck,
  Hammer,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ModeToggle } from "@/components/shell/mode-toggle";
import { useAuthStore } from "@/lib/store/auth-store";
import { usePreferencesStore } from "@/lib/store/preferences-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const PROJECTS: NavItem = { href: "/dashboard", label: "Projects", icon: FolderKanban };
const BUILDER: NavItem = { href: "/new", label: "Builder", icon: Hammer };
const PASSPORT: NavItem = { href: "/launch-passport", label: "Launch Passport", icon: ShieldCheck };
const CONNECTORS: NavItem = { href: "/connectors", label: "Connectors", icon: Blocks };
const AI_PROVIDERS: NavItem = { href: "/ai-providers", label: "AI Providers", icon: Sparkles };
const SETTINGS: NavItem = { href: "/settings", label: "Settings", icon: Settings };

/** Founder mode stays outcome-focused; Builder mode adds the technical surfaces. */
const FOUNDER_NAV: NavItem[] = [PROJECTS, PASSPORT, CONNECTORS, SETTINGS];
const BUILDER_NAV: NavItem[] = [PROJECTS, BUILDER, PASSPORT, CONNECTORS, AI_PROVIDERS, SETTINGS];

function useSignOut() {
  const router = useRouter();
  const signOut = useAuthStore((s) => s.signOut);
  return React.useCallback(async () => {
    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      await createClient().auth.signOut();
    }
    signOut();
    router.push("/");
    router.refresh();
  }, [router, signOut]);
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-white/[0.06] text-foreground"
          : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
      )}
    >
      {active && (
        <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-origin" />
      )}
      <Icon
        className={cn("size-4", active ? "text-origin" : "text-muted-foreground group-hover:text-foreground")}
        strokeWidth={1.75}
      />
      {label}
    </Link>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const mode = usePreferencesStore((s) => s.mode);
  const nav = mode === "builder" ? BUILDER_NAV : FOUNDER_NAV;
  const signOut = useSignOut();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-white/[0.06] bg-card/40 p-4 lg:flex">
      <Link
        href="/dashboard"
        className="mb-6 flex w-fit items-center rounded-md px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Logo />
      </Link>

      <Link
        href="/new"
        className="mb-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-origin px-4 text-sm font-medium text-origin-foreground transition-all hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Plus className="size-4" strokeWidth={2} /> New project
      </Link>

      <ModeToggle className="mb-3" />

      <nav className="flex flex-1 flex-col gap-1">
        {nav.map((n) => (
          <NavLink key={n.href} {...n} active={isActive(n.href)} />
        ))}
        <div className="mt-auto flex flex-col gap-1 pt-4">
          <a
            href="mailto:support@origyn.app"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/[0.03] hover:text-foreground"
          >
            <LifeBuoy className="size-4" strokeWidth={1.75} /> Help &amp; support
          </a>
        </div>
      </nav>

      <div className="mt-3 border-t border-white/[0.06] pt-3">
        <div className="flex items-center gap-2.5 rounded-xl px-2 py-1.5">
          <Avatar name={user?.name} email={user?.email} className="size-8 text-xs" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {user?.name ?? "Founder"}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <ThemeToggle />
        </div>
        <button
          onClick={signOut}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/[0.03] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogOut className="size-4" strokeWidth={1.75} /> Sign out
        </button>
      </div>
    </aside>
  );
}

/** Compact bar for < lg: logo, new project, nav strip, user. */
export function AppMobileBar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const mode = usePreferencesStore((s) => s.mode);
  const nav = mode === "builder" ? BUILDER_NAV : FOUNDER_NAV;
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="sticky top-0 z-40 border-b border-white/[0.06] bg-background/80 backdrop-blur-xl lg:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Link href="/dashboard" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-origin px-3 text-sm font-medium text-origin-foreground"
          >
            <Plus className="size-4" strokeWidth={2} /> New
          </Link>
          <Avatar name={user?.name} email={user?.email} className="size-8 text-xs" />
        </div>
      </div>
      <nav className="flex items-center gap-1.5 overflow-x-auto px-3 pb-2">
        <ModeToggle className="shrink-0" />
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              isActive(n.href)
                ? "bg-white/[0.06] text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
