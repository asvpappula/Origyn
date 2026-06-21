"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Layered ambient backdrop: technical grid + drifting emerald glows + grain.
 *  Purely decorative, pointer-events-none, sits behind content. */
export function AmbientBackground({
  className,
  grid = true,
}: {
  className?: string;
  grid?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "noise pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className
      )}
    >
      {grid && <div className="bg-grid mask-radial absolute inset-0 opacity-60" />}

      <motion.div
        className="absolute left-1/2 top-[-18%] h-[44rem] w-[44rem] -translate-x-1/2 rounded-full bg-origin/15 blur-[130px]"
        animate={{ opacity: [0.45, 0.75, 0.45], scale: [1, 1.06, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[-10%] top-[20%] h-[26rem] w-[26rem] rounded-full bg-info/10 blur-[120px]"
        animate={{ opacity: [0.3, 0.5, 0.3], y: [0, -20, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-15%] left-[5%] h-[24rem] w-[24rem] rounded-full bg-origin/10 blur-[120px]"
        animate={{ opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
