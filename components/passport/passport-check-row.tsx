"use client";

import Link from "next/link";
import {
  Check,
  AlertTriangle,
  X,
  Clock,
  HelpCircle,
  ArrowRight,
  ExternalLink,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { STATUS_META, type PassportCheck, type PassportStatus } from "@/lib/passport/checks";
import { cn } from "@/lib/utils";

const STATUS_ICON: Record<PassportStatus, LucideIcon> = {
  pass: Check,
  warning: AlertTriangle,
  fail: X,
  coming_soon: Clock,
  unknown: HelpCircle,
};

/** Per-status accents. Origin green is reserved for pass/verified only. */
const STATUS_STYLE: Record<
  PassportStatus,
  { ring: string; icon: string; chip: string }
> = {
  pass: {
    ring: "border-origin/25",
    icon: "border-origin/30 bg-origin/10 text-origin",
    chip: "bg-origin/10 text-origin-soft",
  },
  warning: {
    ring: "border-warning/25",
    icon: "border-warning/30 bg-warning/10 text-warning",
    chip: "bg-warning/12 text-warning",
  },
  fail: {
    ring: "border-danger/30",
    icon: "border-danger/30 bg-danger/10 text-danger",
    chip: "bg-danger/12 text-danger",
  },
  coming_soon: {
    ring: "border-info/20",
    icon: "border-info/25 bg-info/10 text-info",
    chip: "bg-info/12 text-info",
  },
  unknown: {
    ring: "border-border",
    icon: "border-white/10 bg-white/[0.03] text-muted-foreground",
    chip: "bg-muted text-muted-foreground",
  },
};

export function PassportCheckRow({ check }: { check: PassportCheck }) {
  const Icon = STATUS_ICON[check.status];
  const style = STATUS_STYLE[check.status];
  const meta = STATUS_META[check.status];
  const showFix = check.status !== "pass" && (check.fix || check.fixLink);

  return (
    <div
      className={cn(
        "rounded-xl border bg-card/60 p-4 transition-colors",
        style.ring
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border",
            style.icon
          )}
        >
          <Icon className="size-[1.05rem]" strokeWidth={2} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-sm font-semibold leading-snug text-foreground">
              {check.title}
            </h4>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                style.chip
              )}
            >
              {meta.label}
            </span>
          </div>

          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {check.explanation}
          </p>

          {check.envVars && check.envVars.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                Env
              </span>
              {check.envVars.map((v) => (
                <code
                  key={v}
                  className="rounded-md border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[11px] text-foreground/80"
                >
                  {v}
                </code>
              ))}
            </div>
          )}

          {showFix && (
            <div className="mt-3 rounded-lg border border-border bg-background/40 p-3">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <Wrench className="mt-0.5 size-3.5 shrink-0 text-foreground/60" strokeWidth={2} />
                <span>
                  <span className="font-medium text-foreground">Fix: </span>
                  {check.fix}
                </span>
              </p>
              {check.fixLink &&
                (check.fixLink.external ? (
                  <a
                    href={check.fixLink.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    {check.fixLink.label}
                    <ExternalLink className="size-3.5" />
                  </a>
                ) : (
                  <Link
                    href={check.fixLink.href}
                    className="group mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    {check.fixLink.label}
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
