"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";
import { fadeInUp, staggerContainer, staggerItem } from "@/lib/motion";

interface RevealProps extends React.ComponentProps<typeof motion.div> {
  delay?: number;
  variants?: Variants;
  once?: boolean;
}

/** Fade/slide a block in when it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  variants = fadeInUp,
  once = true,
  ...props
}: RevealProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-80px" }}
      variants={variants}
      transition={{ delay }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Container that staggers its <StaggerItem> children into view. */
export function Stagger({
  children,
  className,
  once = true,
}: {
  children: React.ReactNode;
  className?: string;
  once?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-80px" }}
      variants={staggerContainer}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={className} variants={staggerItem}>
      {children}
    </motion.div>
  );
}
