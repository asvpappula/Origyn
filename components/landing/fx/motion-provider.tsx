"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";

/** Honors the user's "reduce motion" OS setting across all marketing motion:
 *  transforms and layout animations are dropped, opacity fades are kept. Done
 *  declaratively via context so it never re-renders children mid-animation. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
