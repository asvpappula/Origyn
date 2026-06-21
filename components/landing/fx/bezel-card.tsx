import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * "Double-bezel" card: an outer tray (hairline + padding + large radius) holding
 * an inner core with its own surface, an inset top highlight, and a concentric
 * (smaller) radius — so it reads like machined glass-in-metal, not a flat box.
 * No backdrop-blur (these scroll), so it stays smooth on mobile.
 */
export const BezelCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { innerClassName?: string }
>(({ className, innerClassName, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-[1.75rem] border border-white/[0.06] bg-white/[0.02] p-1.5",
      className
    )}
    {...props}
  >
    <div
      className={cn(
        "bezel-highlight h-full rounded-[calc(1.75rem-0.375rem)] border border-white/[0.05] bg-card/80",
        innerClassName
      )}
    >
      {children}
    </div>
  </div>
));
BezelCard.displayName = "BezelCard";
