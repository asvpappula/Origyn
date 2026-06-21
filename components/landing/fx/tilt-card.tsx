"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Subtle mouse-tracked 3D tilt. Transform-only (GPU), disabled for touch
 *  (no pointer move) and reduced-motion. */
export function TiltCard({
  children,
  className,
  max = 7,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [transform, setTransform] = React.useState(
    "perspective(1100px) rotateX(0deg) rotateY(0deg)"
  );

  const onMove = (e: React.MouseEvent) => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTransform(
      `perspective(1100px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`
    );
  };

  const reset = () =>
    setTransform("perspective(1100px) rotateX(0deg) rotateY(0deg)");

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ transform }}
      className={cn(
        "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [transform-style:preserve-3d] will-change-transform",
        className
      )}
    >
      {children}
    </div>
  );
}
