"use client";

import * as React from "react";
import { Compass, Hammer } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { usePreferencesStore, type WorkMode } from "@/lib/store/preferences-store";
import { cn } from "@/lib/utils";

const MODES: { value: WorkMode; label: string; icon: LucideIcon }[] = [
  { value: "founder", label: "Founder", icon: Compass },
  { value: "builder", label: "Builder", icon: Hammer },
];

/**
 * Segmented Founder/Builder switch. Real, persisted preference — it changes
 * which navigation surfaces are shown (see app-sidebar).
 */
export function ModeToggle({ className }: { className?: string }) {
  const mode = usePreferencesStore((s) => s.mode);
  const setMode = usePreferencesStore((s) => s.setMode);

  return (
    <div
      role="tablist"
      aria-label="Workspace mode"
      className={cn(
        "grid grid-cols-2 gap-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-1",
        className
      )}
    >
      {MODES.map((m) => {
        const active = mode === m.value;
        return (
          <button
            key={m.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setMode(m.value)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-white/[0.06] text-foreground shadow-soft"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <m.icon
              className={cn("size-3.5", active ? "text-origin" : "")}
              strokeWidth={1.75}
            />
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
