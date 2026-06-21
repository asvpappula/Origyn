import type {
  AppType,
  StylePackId,
  BrandKit,
  Page,
  PageNode,
  ProjectPlan,
  NodeType,
} from "@/lib/types";
import { createNode } from "@/lib/editor/nodes";
import { deriveTheme, type PreviewTheme } from "@/lib/editor/preview-theme";
import { uid } from "@/lib/utils";

function buildPage(
  projectId: string,
  name: string,
  isHome: boolean,
  order: number,
  types: NodeType[]
): Page {
  return {
    id: uid("page"),
    projectId,
    name,
    path: isHome ? "/" : `/${name.toLowerCase().replace(/\s+/g, "-")}`,
    order,
    isHome,
    tree: types.map((t) => createNode(t)),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function setProp(node: PageNode, patch: Record<string, unknown>) {
  node.props = { ...node.props, ...patch };
}

export interface Scaffold {
  pages: Page[];
  theme: PreviewTheme;
  brandKit: BrandKit;
}

export function scaffoldProject(
  projectId: string,
  opts: {
    name: string;
    appType?: AppType;
    stylePackId?: StylePackId;
    plan?: ProjectPlan;
  }
): Scaffold {
  const { name, appType, stylePackId, plan } = opts;
  const theme = deriveTheme(stylePackId);

  const brandKit: BrandKit = {
    id: uid("brand"),
    projectId,
    name,
    colors: [
      { name: "Accent", value: theme.accent },
      { name: "Background", value: theme.mode === "dark" ? "#0b0b0d" : "#ffffff" },
      { name: "Text", value: theme.mode === "dark" ? "#fafaf7" : "#0c0c0e" },
    ],
    typography: { display: "Geist", body: "Geist", mono: "Geist Mono" },
    radius: theme.radius,
    shadow: "soft",
    motion: "calm",
    personality: ["Modern", "Trustworthy", "Premium"],
  };

  // Page set varies a little by archetype, with a believable default.
  const landingTypes: NodeType[] =
    appType === "ai_tool"
      ? ["navbar", "hero", "feature_cards", "stat", "cta", "section"]
      : ["navbar", "hero", "stat", "feature_cards", "pricing", "cta", "section"];

  const appPageTypes: NodeType[] =
    appType === "ai_tool" ? ["dashboard"] : ["dashboard"];

  const pages: Page[] = [
    buildPage(projectId, "Landing", true, 0, landingTypes),
    buildPage(projectId, "Dashboard", false, 1, appPageTypes),
    buildPage(projectId, "Pricing", false, 2, ["navbar", "pricing", "cta", "section"]),
    buildPage(projectId, "Settings", false, 3, ["settings"]),
  ];

  // Inject brand + plan-derived copy so the generated app feels specific.
  const landing = pages[0];
  const navbar = landing.tree.find((n) => n.type === "navbar");
  const hero = landing.tree.find((n) => n.type === "hero");
  const footer = landing.tree.find((n) => n.type === "section");
  const pricing = pages.find((p) => p.name === "Pricing")?.tree.find((n) => n.type === "pricing");

  if (navbar) setProp(navbar, { brand: name });
  if (footer) setProp(footer, { brand: name, variant: "footer" });
  if (pricing) setProp(pricing, { toggle: true });
  if (hero) {
    setProp(hero, {
      eyebrow: `Introducing ${name}`,
      title: plan?.improvedIdea
        ? truncate(plan.improvedIdea, 70)
        : `Meet ${name}`,
      subtitle:
        plan?.targetCustomer
          ? `Built for ${plan.targetCustomer.toLowerCase()}.`
          : "The fastest way to turn your idea into something real.",
    });
  }

  return { pages, theme, brandKit };
}

function truncate(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n).trim()}…` : s;
}
