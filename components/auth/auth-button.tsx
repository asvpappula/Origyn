"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: "primary" | "secondary";
}

/** Full-width auth action button. Primary is the emerald brand pill (matching
 *  the landing/pricing CTAs); secondary is a neutral glass pill. Shows a spinner
 *  and locks interaction while loading. */
export function AuthButton({
  loading = false,
  variant = "primary",
  className,
  children,
  disabled,
  ...props
}: AuthButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-60",
        variant === "primary"
          ? "bg-origin text-origin-foreground hover:shadow-glow"
          : "border border-white/10 bg-white/[0.04] text-foreground hover:bg-white/[0.08]",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
