import * as React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS: Record<
  "error" | "success" | "info",
  { icon: LucideIcon; className: string }
> = {
  error: { icon: AlertCircle, className: "border-danger/30 bg-danger/10 text-danger" },
  success: {
    icon: CheckCircle2,
    className: "border-success/30 bg-success/10 text-success",
  },
  info: {
    icon: Info,
    className: "border-white/10 bg-white/[0.03] text-muted-foreground",
  },
};

/** Inline status banner for form-level messages. Errors announce via role=alert
 *  so screen readers pick them up immediately. */
export function AuthBanner({
  variant = "error",
  children,
}: {
  variant?: "error" | "success" | "info";
  children: React.ReactNode;
}) {
  const { icon: Icon, className } = VARIANTS[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm",
        className
      )}
    >
      <Icon className="mt-px size-4 shrink-0" strokeWidth={2} />
      <span className="leading-relaxed">{children}</span>
    </div>
  );
}
