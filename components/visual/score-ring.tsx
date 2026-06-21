"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";
import { clamp, cn } from "@/lib/utils";

/** Signature component: an animated circular readiness gauge.
 *  Reused by the dashboard, the editor Readiness/Brand panels, and the
 *  marketing site. Renders crisply from ~72px up to 128px. */
export function ScoreRing({
  value,
  size = 128,
  stroke = 10,
  label,
  className,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const gradientId = useId();
  const v = clamp(Math.round(value), 0, 100);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - v / 100);

  // Color band shifts with the score: emerald strong, amber mid, red low.
  // Two stops give the arc a premium sheen instead of a flat fill.
  const tone =
    v >= 80
      ? { from: "var(--origin-soft)", to: "var(--origin)" }
      : v >= 55
        ? { from: "var(--warning)", to: "var(--warning)" }
        : { from: "var(--danger)", to: "var(--danger)" };

  return (
    <div
      className={cn(
        "relative inline-grid shrink-0 place-items-center",
        className
      )}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 overflow-visible"
        aria-hidden
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={`hsl(${tone.from})`} />
            <stop offset="100%" stopColor={`hsl(${tone.to})`} />
          </linearGradient>
        </defs>

        {/* Track — always a full, visible ring so the gauge reads as
            "out of 100". Tied to foreground so it works in both themes. */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="hsl(var(--foreground) / 0.1)"
          strokeWidth={stroke}
        />

        {/* Progress arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: reduce ? offset : circ }}
          whileInView={{ strokeDashoffset: offset }}
          viewport={{ once: true, amount: 0.6 }}
          transition={
            reduce ? { duration: 0 } : { duration: 1.1, ease: [0.16, 1, 0.3, 1] }
          }
          style={{
            filter: `drop-shadow(0 0 ${Math.max(2, stroke * 0.4)}px hsl(${tone.to} / 0.45))`,
          }}
        />
      </svg>

      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center leading-none">
          <div
            className="font-mono font-semibold tabular-nums text-foreground"
            style={{ fontSize: size * 0.3 }}
          >
            {v}
          </div>
          {label && (
            <div
              className="mt-1 font-medium uppercase tracking-[0.16em] text-muted-foreground"
              style={{ fontSize: Math.max(8, size * 0.1) }}
            >
              {label}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
