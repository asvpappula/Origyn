"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Emerald glow that follows the cursor inside the element (on hover). */
export function Spotlight({
  children,
  className,
  size = 320,
}: {
  children: React.ReactNode;
  className?: string;
  size?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState({ x: -size, y: -size });

  const onMove = (e: React.MouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={cn("group relative overflow-hidden", className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(${size}px circle at ${pos.x}px ${pos.y}px, hsl(var(--origin) / 0.14), transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
}
