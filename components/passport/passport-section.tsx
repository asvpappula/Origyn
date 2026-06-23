"use client";

import {
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { PassportCheckRow } from "@/components/passport/passport-check-row";
import type { PassportCategory, PassportStatus } from "@/lib/passport/checks";
import { cn } from "@/lib/utils";

/** Worst-status wins for the category rollup, so a section never reads "green"
 *  while it hides a failing check. coming_soon/unknown don't mask real problems. */
function rollup(statuses: PassportStatus[]): PassportStatus {
  if (statuses.includes("fail")) return "fail";
  if (statuses.includes("warning")) return "warning";
  if (statuses.includes("pass")) return "pass";
  if (statuses.includes("unknown")) return "unknown";
  return "coming_soon";
}

const ROLLUP_BADGE: Record<
  PassportStatus,
  { label: string; variant: "success" | "warning" | "danger" | "info" | "muted" }
> = {
  pass: { label: "All clear", variant: "success" },
  warning: { label: "Review", variant: "warning" },
  fail: { label: "Blocked", variant: "danger" },
  coming_soon: { label: "Coming soon", variant: "info" },
  unknown: { label: "Verify", variant: "muted" },
};

function CountDot({
  n,
  text,
  dot,
}: {
  n: number;
  text: string;
  dot: string;
}) {
  if (n === 0) return null;
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium", text)}>
      <span className={cn("size-1.5 rounded-full", dot)} />
      {n}
    </span>
  );
}

export function PassportSection({ category }: { category: PassportCategory }) {
  const statuses = category.checks.map((c) => c.status);
  const status = rollup(statuses);
  const badge = ROLLUP_BADGE[status];

  const counts = {
    pass: statuses.filter((s) => s === "pass").length,
    warning: statuses.filter((s) => s === "warning").length,
    fail: statuses.filter((s) => s === "fail").length,
  };

  return (
    <AccordionItem
      value={category.id}
      className="overflow-hidden rounded-xl border border-border bg-card/40 last:border-b"
    >
      <AccordionTrigger className="px-4 hover:no-underline">
        <div className="flex flex-1 items-center justify-between gap-3 pr-2">
          <div className="min-w-0 text-left">
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-semibold text-foreground">
                {category.label}
              </span>
              <Badge variant={badge.variant}>{badge.label}</Badge>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {category.blurb}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <CountDot n={counts.fail} text="text-danger" dot="bg-danger" />
            <CountDot n={counts.warning} text="text-warning" dot="bg-warning" />
            <CountDot n={counts.pass} text="text-origin" dot="bg-origin" />
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4">
        <div className="space-y-2.5 pb-1">
          {category.checks.map((check) => (
            <PassportCheckRow key={check.id} check={check} />
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
