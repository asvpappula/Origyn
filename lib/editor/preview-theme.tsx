"use client";

import * as React from "react";
import type { StylePackId } from "@/lib/types";
import { stylePackById } from "@/lib/data/style-packs";

/** The live theme the generated preview renders with. AI + brand edits mutate
 *  this, so changes are immediately visible in the canvas. */
export interface PreviewTheme {
  mode: "light" | "dark";
  accent: string; // hex
  radius: number; // px
  density: "compact" | "comfortable" | "spacious";
  font: "sans" | "serif" | "mono";
  animate: boolean;
}

export interface PreviewPalette {
  bg: string;
  surface: string;
  surface2: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentText: string;
}

export function palette(t: PreviewTheme): PreviewPalette {
  const base =
    t.mode === "dark"
      ? {
          bg: "#0b0b0d",
          surface: "#141416",
          surface2: "#1c1c1f",
          text: "#fafaf7",
          muted: "#a0a0aa",
          border: "#272729",
        }
      : {
          bg: "#ffffff",
          surface: "#f8f8f6",
          surface2: "#f1f1ee",
          text: "#0c0c0e",
          muted: "#6b7280",
          border: "#e7e7e3",
        };
  return { ...base, accent: t.accent, accentText: readableOn(t.accent) };
}

/** Pick black/white text for legibility on an accent color. */
export function readableOn(hex: string): string {
  const c = hex.replace("#", "");
  if (c.length < 6) return "#ffffff";
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#0c0c0e" : "#ffffff";
}

export function densityPad(d: PreviewTheme["density"]): {
  section: string;
  gap: string;
} {
  switch (d) {
    case "compact":
      return { section: "py-10 px-6", gap: "gap-4" };
    case "spacious":
      return { section: "py-24 px-8", gap: "gap-10" };
    default:
      return { section: "py-16 px-7", gap: "gap-6" };
  }
}

export function deriveTheme(stylePackId?: StylePackId): PreviewTheme {
  const pack = stylePackById(stylePackId);
  const accent = pack?.preview.accent ?? "#00c281";
  const lightPacks: StylePackId[] = ["stripe", "notion", "yc_saas"];
  const mode: PreviewTheme["mode"] =
    stylePackId && lightPacks.includes(stylePackId) ? "light" : "dark";
  return {
    mode,
    accent: accent === "#ffffff" ? "#0c0c0e" : accent,
    radius: stylePackId === "vercel" ? 6 : 12,
    density: "comfortable",
    font: stylePackId === "luxury_minimal" ? "serif" : "sans",
    animate: true,
  };
}

const PreviewThemeContext = React.createContext<PreviewTheme | null>(null);

export function PreviewThemeProvider({
  theme,
  children,
}: {
  theme: PreviewTheme;
  children: React.ReactNode;
}) {
  return (
    <PreviewThemeContext.Provider value={theme}>
      {children}
    </PreviewThemeContext.Provider>
  );
}

export function usePreviewTheme(): { theme: PreviewTheme; p: PreviewPalette } {
  const theme = React.useContext(PreviewThemeContext);
  const fallback = deriveTheme();
  const t = theme ?? fallback;
  return { theme: t, p: palette(t) };
}
