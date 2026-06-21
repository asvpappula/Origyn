import * as React from "react";
import { cn } from "@/lib/utils";

/** Seamless horizontal marquee. Two equal copies slide -50% together; pauses on
 *  hover, stops for reduced-motion. The clone is hidden from screen readers. */
export function Marquee({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]",
        className
      )}
    >
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        <div className="flex shrink-0 items-center gap-14 pr-14">{children}</div>
        <div aria-hidden className="flex shrink-0 items-center gap-14 pr-14">
          {children}
        </div>
      </div>
    </div>
  );
}
