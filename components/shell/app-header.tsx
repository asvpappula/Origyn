"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { UserMenu } from "@/components/shell/user-menu";
import { cn } from "@/lib/utils";

const nav = [{ href: "/dashboard", label: "Projects" }];

export function AppHeader() {
  const pathname = usePathname();
  return (
    <header className="glass sticky top-0 z-40 border-b border-border/70">
      <div className="container flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm transition-colors",
                  pathname === n.href
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm">
            <Link href="/new">
              <Plus className="size-4" />
              New project
            </Link>
          </Button>
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
