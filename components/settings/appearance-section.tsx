"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Palette, Sun, Moon, Monitor, RotateCcw, Compass } from "lucide-react";
import { toast } from "sonner";
import { useTourStore } from "@/lib/store/tour-store";

/**
 * Appearance settings. Two REAL controls — no placeholders:
 *  1. Theme switcher (Light / Dark / System) backed by next-themes. The choice
 *     persists via next-themes' own localStorage handling and applies the
 *     `class` attribute on <html> (configured in app-providers).
 *  2. "Restart product tour" — resets the tour-completion flag and routes the
 *     user to the dashboard, where the ProductTour picks the reset state up.
 */

const FRAME = "rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6";

type ThemeOption = {
  value: "light" | "dark" | "system";
  label: string;
  icon: typeof Sun;
};

const THEME_OPTIONS: ThemeOption[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function AppearanceSection({ id }: { id?: string }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const restartTour = useTourStore((s) => s.restartTour);

  // next-themes returns undefined on the first render; only reflect the active
  // theme after mount to avoid a hydration mismatch (server has no theme).
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  // `theme` is "light" | "dark" | "system"; default config is "dark".
  const active = mounted ? theme ?? "system" : undefined;

  const onRestartTour = () => {
    restartTour();
    toast.success("Product tour restarted — heading to your dashboard.");
    router.push("/dashboard");
  };

  return (
    <section id={id} className={FRAME}>
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
          <Palette className="size-4" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Appearance</h2>
          <p className="text-xs text-muted-foreground">
            Theme and the in-app guided tour.
          </p>
        </div>
      </div>

      {/* Theme — segmented control, real persistence via next-themes */}
      <div className="border-b border-white/[0.06] pb-5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">Theme</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Choose a look, or follow your system setting. Saved on this device.
            </p>
          </div>
        </div>
        <div
          role="radiogroup"
          aria-label="Theme"
          className="mt-3 inline-flex rounded-xl border border-white/[0.08] bg-white/[0.02] p-1"
        >
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = active === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                // Until mounted, render an inert neutral state (no active
                // highlight) so server and first client render match.
                disabled={!mounted}
                onClick={() => setTheme(opt.value)}
                className={[
                  "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors",
                  selected
                    ? "bg-white/[0.08] text-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground",
                  !mounted ? "opacity-60" : "",
                ].join(" ")}
              >
                <Icon className="size-4" strokeWidth={1.75} />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Restart product tour — real reset + navigation */}
      <div className="flex items-start justify-between gap-4 pt-5">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <Compass className="size-4 text-origin" strokeWidth={1.75} />
            Product tour
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Replay the guided walkthrough of Origyn from your dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={onRestartTour}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07]"
        >
          <RotateCcw className="size-4" strokeWidth={1.75} />
          Restart tour
        </button>
      </div>
    </section>
  );
}
