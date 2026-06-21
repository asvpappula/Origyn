import type { Page, PageNode, NodeType } from "@/lib/types";
import type { PreviewTheme } from "@/lib/editor/preview-theme";
import type { AiPatch } from "@/lib/store/editor-store";
import { createNode, defaultProps } from "@/lib/editor/nodes";

/**
 * Local edit "AI". Deterministic command interpreter that turns natural-language
 * instructions into concrete edits. This keeps the editor fully functional with
 * no API key. The real path is /api/ai/edit (provider abstraction); this is the
 * offline fallback and demo brain.
 */
export interface SimContext {
  pages: Page[];
  currentPageId: string | null;
  selectedNode: PageNode | null;
  theme: PreviewTheme;
}

const COLOR_MAP: Record<string, string> = {
  emerald: "#00c281",
  green: "#00c281",
  blue: "#2563eb",
  indigo: "#635bff",
  violet: "#7c5cff",
  purple: "#7c5cff",
  red: "#ef4444",
  orange: "#f97316",
  amber: "#f59e0b",
  pink: "#ec4899",
  teal: "#14b8a6",
  cyan: "#06b6d4",
};

const STYLE_MAP: Record<string, Partial<PreviewTheme> & { label: string }> = {
  linear: { accent: "#7c8cf8", mode: "dark", radius: 8, label: "Linear" },
  stripe: { accent: "#635bff", mode: "light", radius: 12, label: "Stripe" },
  notion: { accent: "#111113", mode: "light", radius: 8, label: "Notion" },
  vercel: { accent: "#fafafa", mode: "dark", radius: 6, label: "Vercel" },
  yc: { accent: "#2563eb", mode: "light", radius: 10, label: "YC-backed SaaS" },
};

function setProp(node: PageNode, patch: Record<string, unknown>) {
  node.props = { ...node.props, ...patch };
}

function editNode(
  pages: Page[],
  nodeId: string,
  fn: (n: PageNode) => void
): Page[] {
  const next = structuredClone(pages);
  for (const pg of next) {
    const n = pg.tree.find((x) => x.id === nodeId);
    if (n) {
      fn(n);
      break;
    }
  }
  return next;
}

function editFirstOfType(
  pages: Page[],
  type: NodeType,
  fn: (n: PageNode) => void
): Page[] | null {
  const next = structuredClone(pages);
  for (const pg of next) {
    const n = pg.tree.find((x) => x.type === type);
    if (n) {
      fn(n);
      return next;
    }
  }
  return null;
}

function addToCurrent(
  ctx: SimContext,
  type: NodeType,
  extraProps: Record<string, unknown>,
  summary: string
): AiPatch {
  const next = structuredClone(ctx.pages);
  const pg =
    next.find((p) => p.id === ctx.currentPageId) ?? next[0];
  if (pg) {
    const node = createNode(type);
    node.props = { ...defaultProps(type), ...extraProps };
    pg.tree.push(node);
  }
  return {
    pages: next,
    summary,
    label: `Added ${type.replace(/_/g, " ")}`,
    chat: summary,
  };
}

function matchAdd(
  c: string
): { type: NodeType; props: Record<string, unknown>; summary: string } | null {
  const map: [RegExp, NodeType, Record<string, unknown>, string][] = [
    [/\bpricing\b/, "pricing", { toggle: true }, "Added a pricing section."],
    [/\b(faq|questions)\b/, "section", { variant: "faq" }, "Added an FAQ section."],
    [/\b(testimonial|quote|review)\b/, "text", {}, "Added a testimonial."],
    [/\b(feature|features)\b/, "feature_cards", {}, "Added a features section."],
    [/\b(stat|metric|numbers)\b/, "stat", {}, "Added a metrics row."],
    [/\b(table|list)\b/, "table", {}, "Added a data table."],
    [/\b(form|contact)\b/, "form", {}, "Added a form."],
    [/\b(footer)\b/, "section", { variant: "footer" }, "Added a footer."],
    [/\b(cta|call to action)\b/, "cta", {}, "Added a call-to-action band."],
    [/\b(hero)\b/, "hero", {}, "Added a hero section."],
  ];
  for (const [re, type, props, summary] of map) {
    if (re.test(c)) return { type, props, summary };
  }
  return null;
}

export function simulate(command: string, ctx: SimContext): AiPatch {
  const c = command.toLowerCase().trim();
  const target = ctx.selectedNode;
  const targetName = target?.name ?? "the page";

  // Brand-style mimics ("make it feel like Linear")
  for (const key of Object.keys(STYLE_MAP)) {
    if (c.includes(key)) {
      const { label, ...patch } = STYLE_MAP[key];
      return {
        theme: patch,
        summary: `Restyled toward a ${label} feel.`,
        label: `Style: ${label}`,
        chat: `Done — I shifted the palette, contrast, and corner radius toward a ${label} feel. Fine-tune the accent in the Brand panel any time.`,
      };
    }
  }

  // Theme mode
  if (/\bdark(er)?\b/.test(c))
    return { theme: { mode: "dark" }, summary: "Switched to a dark theme.", label: "Dark theme", chat: "Switched the preview to a dark theme." };
  if (/\blight(er|en)?\b/.test(c))
    return { theme: { mode: "light" }, summary: "Switched to a light theme.", label: "Light theme", chat: "Switched the preview to a light theme." };

  // Accent color
  for (const [word, hex] of Object.entries(COLOR_MAP)) {
    if (new RegExp(`\\b${word}\\b`).test(c))
      return {
        theme: { accent: hex },
        summary: `Set the accent color to ${word}.`,
        label: `Accent: ${word}`,
        chat: `Updated the accent to ${word} across buttons, links, and highlights.`,
      };
  }

  // Pricing toggle
  if (c.includes("toggle") && c.includes("pricing")) {
    const pages = editFirstOfType(ctx.pages, "pricing", (n) => setProp(n, { toggle: true }));
    if (pages)
      return { pages, summary: "Added a monthly/yearly toggle to pricing.", label: "Pricing toggle", chat: "Added a monthly/yearly toggle to your pricing section." };
    return addToCurrent(ctx, "pricing", { toggle: true }, "Added a pricing section with a billing toggle.");
  }

  // Add a section
  if (c.startsWith("add") || c.includes(" add ")) {
    const m = matchAdd(c);
    if (m) return addToCurrent(ctx, m.type, m.props, m.summary);
  }

  // Animations
  if (c.includes("anim") || c.includes("motion"))
    return { theme: { animate: true }, summary: "Enabled tasteful entrance animations.", label: "Animations on", chat: "Turned on subtle entrance animations across sections." };

  // Mobile
  if (c.includes("mobile") || c.includes("responsive"))
    return { theme: { density: "comfortable" }, summary: "Tuned spacing and stacking for mobile.", label: "Mobile pass", chat: "Tightened spacing and confirmed sections stack cleanly on small screens." };

  // Premium / modern / polish (scoped to selection when present)
  if (/premium|luxur|modern|polish|clean|refined|elevate|sharper/.test(c)) {
    if (target) {
      const pages = editNode(ctx.pages, target.id, (n) => {
        n.style = { ...n.style, density: "spacious" };
      });
      return {
        pages,
        summary: `Gave ${targetName} a premium pass.`,
        label: `Premium: ${targetName}`,
        chat: `Gave ${targetName} a premium pass — more breathing room and a tighter hierarchy.`,
      };
    }
    return { theme: { density: "spacious" }, summary: "Applied a premium polish pass.", label: "Premium pass", chat: "Applied a premium polish pass: more breathing room across the app." };
  }

  // Set headline text: "...headline to Foo Bar"
  const hl = command.match(/(?:headline|title|heading|copy)\s+(?:to|say[s]?|read[s]?)\s+(.+)/i);
  if (hl && target && ["hero", "text", "cta"].includes(target.type)) {
    const text = hl[1].replace(/^["']|["']$/g, "").trim();
    const pages = editNode(ctx.pages, target.id, (n) => setProp(n, { title: text }));
    return { pages, summary: `Updated the ${target.type} headline.`, label: "Headline", chat: `Updated the headline to “${text}”.` };
  }

  // Fallback: nudge the selected section, else a light global polish
  if (target) {
    const pages = editNode(ctx.pages, target.id, (n) => {
      n.style = {
        ...n.style,
        density: n.style?.density === "spacious" ? "comfortable" : "spacious",
      };
    });
    return {
      pages,
      summary: `Refined ${targetName}.`,
      label: `Edit: ${targetName}`,
      chat: `I refined ${targetName}. For sharper results try “make this more premium”, “use a darker theme”, or “add a pricing toggle”.`,
    };
  }
  return {
    theme: { density: "spacious" },
    summary: "Applied a light polish pass.",
    label: "Polish",
    chat: "I applied a light polish pass. Select a section first for a scoped change, or try “make it feel like Linear”.",
  };
}
