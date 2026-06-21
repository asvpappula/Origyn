"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";
import { blurUp, blurStagger } from "@/lib/motion";

interface AppearProps extends React.ComponentProps<typeof motion.div> {
  delay?: number;
  variants?: Variants;
  /** For above-the-fold content (heroes). Renders directly in the visible
   *  state instead of waiting for a scroll observer — which can miss the
   *  initial in-view check and leave the element stuck hidden. */
  immediate?: boolean;
}

/** Blur + fade-up entrance when scrolled into view. With `immediate`, the
 *  element is rendered visible on first paint (no entrance) so it can never be
 *  stuck hidden. Reduced motion is handled by the MotionConfig in the layout. */
export function Appear({
  children,
  className,
  delay = 0,
  variants = blurUp,
  immediate = false,
  ...props
}: AppearProps) {
  if (immediate) {
    return (
      <motion.div
        className={className}
        initial={false}
        animate="show"
        variants={variants}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={variants}
      transition={{ delay }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function AppearGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={blurStagger}
    >
      {children}
    </motion.div>
  );
}

export function AppearItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={className} variants={blurUp}>
      {children}
    </motion.div>
  );
}
