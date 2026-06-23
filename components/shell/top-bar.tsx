"use client";

import * as React from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AccountMenu } from "@/components/shell/account-menu";

/**
 * Slim desktop top bar for the right column (hidden on mobile, shown lg+).
 * Left side is a subtle spacer; right side carries the theme toggle and the
 * account menu. Sticky and matched to the dark chrome.
 */
export function TopBar() {
  return (
    <header className="sticky top-0 z-30 hidden h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-background/80 px-6 backdrop-blur-xl lg:flex">
      {/* Left: subtle spacer (page label slot for future use). */}
      <div className="min-w-0 flex-1" aria-hidden />
      <div className="flex items-center gap-1.5">
        <ThemeToggle />
        <AccountMenu />
      </div>
    </header>
  );
}
