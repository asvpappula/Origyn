"use client";

import { Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function OptionCard({
  icon: Icon,
  label,
  description,
  selected,
  onClick,
}: {
  icon?: LucideIcon;
  label: string;
  description?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected
          ? "border-origin bg-origin/5 shadow-glow"
          : "border-border bg-card hover:border-origin/40 hover:bg-accent/40"
      )}
    >
      {Icon && (
        <div
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-lg border transition-colors",
            selected
              ? "border-origin/40 bg-origin/10 text-origin"
              : "border-border bg-background text-muted-foreground group-hover:text-foreground"
          )}
        >
          <Icon className="size-5" />
        </div>
      )}
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <span
        className={cn(
          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-all",
          selected ? "border-origin bg-origin text-origin-foreground" : "border-border"
        )}
      >
        {selected && <Check className="size-3" />}
      </span>
    </button>
  );
}
