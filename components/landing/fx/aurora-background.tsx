"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Fixed, ambient backdrop for the landing: technical grid + drifting emerald
 *  mesh-orbs + grain. Purely decorative, GPU-only (transform/opacity). */
export function AuroraBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "noise pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background",
        className
      )}
    >
      <div className="bg-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_5%,transparent_70%)]" />

      <motion.div
        className="absolute -left-[12%] top-[-12%] h-[40rem] w-[40rem] rounded-full bg-origin/20 blur-[150px]"
        animate={{ x: [0, 70, 0], y: [0, 40, 0], opacity: [0.5, 0.85, 0.5] }}
        transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[-10%] top-[15%] h-[34rem] w-[34rem] rounded-full bg-info/10 blur-[150px]"
        animate={{ x: [0, -60, 0], y: [0, 36, 0], opacity: [0.3, 0.55, 0.3] }}
        transition={{ duration: 21, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-14%] left-[28%] h-[32rem] w-[32rem] rounded-full bg-origin/12 blur-[150px]"
        animate={{ x: [0, 50, 0], opacity: [0.25, 0.5, 0.25] }}
        transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}
