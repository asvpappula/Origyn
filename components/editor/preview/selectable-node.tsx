"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { PageNode } from "@/lib/types";

/** Wraps a rendered block so it can be clicked to select. The outline + label
 *  chip are editor chrome (origin color), independent of the preview theme. */
export function SelectableNode({
  node,
  selected,
  onSelect,
  children,
}: {
  node: PageNode;
  selected: boolean;
  onSelect?: (id: string | null) => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="group/node relative"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(node.id);
      }}
    >
      {children}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-10 transition-all",
          selected
            ? "ring-2 ring-inset ring-[hsl(var(--origin))]"
            : "ring-0 ring-inset ring-[hsl(var(--origin)/0.5)] group-hover/node:ring-1"
        )}
      />
      <span
        className={cn(
          "pointer-events-none absolute left-2 top-2 z-20 rounded px-1.5 py-0.5 text-[10px] font-medium transition-opacity",
          selected
            ? "bg-[hsl(var(--origin))] text-[hsl(var(--origin-foreground))] opacity-100"
            : "bg-[hsl(var(--origin))] text-[hsl(var(--origin-foreground))] opacity-0 group-hover/node:opacity-90"
        )}
      >
        {node.name}
      </span>
    </div>
  );
}
