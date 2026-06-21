import * as React from "react";
import { cn } from "@/lib/utils";

/** Lightweight avatar with initials fallback (no extra dependency). */
function initialsFrom(name?: string, email?: string): string {
  const src = (name || email || "").trim();
  if (!src) return "·";
  const parts = src.split(/[\s@.]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function Avatar({
  name,
  email,
  src,
  className,
}: {
  name?: string;
  email?: string;
  src?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-secondary text-xs font-semibold text-secondary-foreground",
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name ?? "avatar"} className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initialsFrom(name, email)}</span>
      )}
    </span>
  );
}
