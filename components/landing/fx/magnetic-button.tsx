"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Premium CTA: a fully-rounded pill with a nested "button-in-button" trailing
 * icon that translates diagonally on hover, plus a tactile press. Custom easing.
 */
export function MagneticButton({
  href,
  children,
  variant = "primary",
  size = "default",
  icon = true,
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "glass";
  size?: "default" | "lg";
  icon?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center rounded-full font-medium transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        size === "lg" ? "text-[0.95rem]" : "text-sm",
        icon
          ? size === "lg"
            ? "gap-3 py-2 pl-7 pr-2"
            : "gap-2.5 py-1.5 pl-6 pr-1.5"
          : size === "lg"
            ? "px-7 py-3.5"
            : "px-5 py-2.5",
        variant === "primary"
          ? "bg-origin text-origin-foreground hover:shadow-glow"
          : "border border-white/10 bg-white/[0.04] text-foreground hover:bg-white/[0.08]",
        className
      )}
    >
      <span>{children}</span>
      {icon && (
        <span
          className={cn(
            "grid place-items-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
            size === "lg" ? "size-9" : "size-8",
            variant === "primary" ? "bg-black/15" : "bg-white/10"
          )}
        >
          <ArrowUpRight
            className={size === "lg" ? "size-[1.1rem]" : "size-4"}
            strokeWidth={1.75}
          />
        </span>
      )}
    </Link>
  );
}
