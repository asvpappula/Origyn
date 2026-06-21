"use client";

import { motion } from "framer-motion";
import { clamp, cn } from "@/lib/utils";
import { transitions } from "@/lib/motion";

/** Slim animated progress bar (onboarding stepper, loading states). */
export function Progress({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const v = clamp(value, 0, 100);
  return (
    <div
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-muted",
        className
      )}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className="h-full rounded-full bg-primary"
        initial={false}
        animate={{ width: `${v}%` }}
        transition={transitions.smooth}
      />
    </div>
  );
}
