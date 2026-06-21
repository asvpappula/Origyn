import type { StylePackId } from "@/lib/types";

export interface StylePackMeta {
  id: StylePackId;
  label: string;
  description: string;
  /** Mini palette used to render the style preview card. */
  preview: { bg: string; surface: string; accent: string; text: string };
  tags: string[];
}

export const STYLE_PACKS: StylePackMeta[] = [
  {
    id: "origyn_original",
    label: "Origyn Original",
    description: "Obsidian canvas, earned emerald, editorial serif.",
    preview: { bg: "#0c0c0e", surface: "#161618", accent: "#00c281", text: "#fafaf7" },
    tags: ["Dark", "Premium", "Editorial"],
  },
  {
    id: "linear",
    label: "Linear-style",
    description: "Graphite, crisp, fast. Keyboard-first energy.",
    preview: { bg: "#0f1011", surface: "#1b1c1f", accent: "#7c8cf8", text: "#f4f5f7" },
    tags: ["Dark", "Minimal", "Product"],
  },
  {
    id: "vercel",
    label: "Vercel-style",
    description: "Pure black and white, high contrast, geometric.",
    preview: { bg: "#000000", surface: "#111111", accent: "#ffffff", text: "#ffffff" },
    tags: ["Mono", "Bold", "Geometric"],
  },
  {
    id: "stripe",
    label: "Stripe-style",
    description: "Luminous indigo gradients on a clean light base.",
    preview: { bg: "#f6f9fc", surface: "#ffffff", accent: "#635bff", text: "#0a2540" },
    tags: ["Light", "Gradient", "Trust"],
  },
  {
    id: "notion",
    label: "Notion-style",
    description: "Warm paper, calm type, gentle structure.",
    preview: { bg: "#ffffff", surface: "#f7f6f3", accent: "#0b0b0a", text: "#37352f" },
    tags: ["Light", "Calm", "Docs"],
  },
  {
    id: "yc_saas",
    label: "YC-backed SaaS",
    description: "Clean white, confident blue, ship-it pragmatism.",
    preview: { bg: "#ffffff", surface: "#f4f6fb", accent: "#2563eb", text: "#0b1220" },
    tags: ["Light", "Clean", "Conversion"],
  },
  {
    id: "luxury_minimal",
    label: "Luxury minimal",
    description: "Ink on bone, wide space, quiet confidence.",
    preview: { bg: "#0b0b0b", surface: "#161514", accent: "#cbb083", text: "#f3efe7" },
    tags: ["Dark", "Luxury", "Spacious"],
  },
];

export const stylePackById = (id?: StylePackId): StylePackMeta | undefined =>
  STYLE_PACKS.find((s) => s.id === id);
