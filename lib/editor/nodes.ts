import {
  PanelTop,
  Megaphone,
  LayoutGrid,
  BadgeDollarSign,
  Gauge,
  Table2,
  TextCursorInput,
  KeyRound,
  Settings2,
  BarChart3,
  Square,
  PanelLeft,
  MousePointerClick,
  Bell,
  Command,
  Inbox,
  Type,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import type { NodeType, PageNode } from "@/lib/types";
import { uid } from "@/lib/utils";

export interface BlockMeta {
  type: NodeType;
  label: string;
  category: "Marketing" | "App" | "Forms" | "Overlays";
  icon: LucideIcon;
  description: string;
}

export const BLOCKS: BlockMeta[] = [
  { type: "navbar", label: "Navbar", category: "Marketing", icon: PanelTop, description: "Top navigation with logo and links." },
  { type: "hero", label: "Hero", category: "Marketing", icon: Megaphone, description: "Headline, subtext, and primary CTA." },
  { type: "feature_cards", label: "Feature cards", category: "Marketing", icon: LayoutGrid, description: "A grid of product features." },
  { type: "stat", label: "Metrics", category: "Marketing", icon: Gauge, description: "Key numbers in a row." },
  { type: "pricing", label: "Pricing", category: "Marketing", icon: BadgeDollarSign, description: "Plan comparison with a toggle." },
  { type: "cta", label: "CTA band", category: "Marketing", icon: Rocket, description: "A closing call to action." },
  { type: "section", label: "Section", category: "Marketing", icon: Square, description: "Footer, FAQ, or testimonial." },
  { type: "text", label: "Text", category: "Marketing", icon: Type, description: "A rich text block." },
  { type: "dashboard", label: "Dashboard", category: "App", icon: BarChart3, description: "App frame with stats and a table." },
  { type: "sidebar", label: "Sidebar", category: "App", icon: PanelLeft, description: "App navigation rail." },
  { type: "table", label: "Table", category: "App", icon: Table2, description: "Data table with rows." },
  { type: "analytics_card", label: "Analytics", category: "App", icon: BarChart3, description: "A metric with a sparkline." },
  { type: "settings", label: "Settings", category: "App", icon: Settings2, description: "A settings form page." },
  { type: "form", label: "Form", category: "Forms", icon: TextCursorInput, description: "An input form with fields." },
  { type: "auth", label: "Auth", category: "Forms", icon: KeyRound, description: "Sign in / sign up card." },
  { type: "onboarding", label: "Onboarding", category: "Forms", icon: MousePointerClick, description: "A stepper flow." },
  { type: "empty_state", label: "Empty state", category: "Overlays", icon: Inbox, description: "A zero-data placeholder." },
  { type: "modal", label: "Modal", category: "Overlays", icon: Square, description: "A dialog overlay." },
  { type: "toast", label: "Toast", category: "Overlays", icon: Bell, description: "A notification toast." },
  { type: "command_menu", label: "Command menu", category: "Overlays", icon: Command, description: "A ⌘K command palette." },
];

export const blockMeta = (type: NodeType): BlockMeta | undefined =>
  BLOCKS.find((b) => b.type === type);

/** Default props per block type — what a freshly inserted block renders. */
export function defaultProps(type: NodeType): Record<string, unknown> {
  switch (type) {
    case "navbar":
      return {
        brand: "Acme",
        links: ["Product", "Pricing", "Docs", "Company"],
        cta: "Get started",
      };
    case "hero":
      return {
        eyebrow: "Introducing Acme",
        title: "The fastest way to run your business",
        subtitle:
          "Acme brings your tools together so your team can move faster and stay in flow.",
        primaryCta: "Start free",
        secondaryCta: "Book a demo",
      };
    case "feature_cards":
      return {
        title: "Everything you need, nothing you don't",
        features: [
          { title: "Automations", body: "Put busywork on autopilot." },
          { title: "Insights", body: "Know what's working, instantly." },
          { title: "Collaboration", body: "Your whole team, in sync." },
        ],
      };
    case "stat":
      return {
        items: [
          { value: "12k+", label: "Active teams" },
          { value: "99.99%", label: "Uptime" },
          { value: "4.9/5", label: "Customer rating" },
          { value: "2.3x", label: "Faster workflows" },
        ],
      };
    case "pricing":
      return {
        title: "Simple, honest pricing",
        tiers: [
          { name: "Starter", price: 0, blurb: "For trying things out", features: ["1 project", "Community support"] },
          { name: "Pro", price: 29, blurb: "For growing teams", features: ["Unlimited projects", "Priority support", "Analytics"], featured: true },
          { name: "Scale", price: 99, blurb: "For serious scale", features: ["SSO", "Audit logs", "SLA"] },
        ],
      };
    case "cta":
      return { title: "Ready to get started?", subtitle: "Join thousands of teams already moving faster.", cta: "Start free" };
    case "section":
      return { variant: "footer", brand: "Acme" };
    case "text":
      return { title: "Loved by modern teams", body: "“Acme changed how we ship. We do in a day what used to take a week.”" };
    case "dashboard":
      return {
        title: "Overview",
        stats: [
          { label: "Revenue", value: "$48.2k", delta: "+12%" },
          { label: "Active users", value: "2,481", delta: "+4%" },
          { label: "Churn", value: "1.2%", delta: "-0.3%" },
        ],
      };
    case "sidebar":
      return { items: ["Overview", "Customers", "Billing", "Settings"] };
    case "table":
      return {
        columns: ["Customer", "Plan", "Status", "MRR"],
        rows: [
          ["Brewline", "Pro", "Active", "$290"],
          ["Atlas", "Scale", "Active", "$990"],
          ["Muse", "Starter", "Trial", "$0"],
        ],
      };
    case "analytics_card":
      return { label: "Weekly revenue", value: "$12,840", delta: "+8.4%" };
    case "settings":
      return { title: "Settings", fields: ["Workspace name", "Billing email", "Time zone"] };
    case "form":
      return { title: "Get in touch", fields: ["Name", "Email", "Message"], cta: "Send" };
    case "auth":
      return { title: "Welcome back", cta: "Sign in" };
    case "onboarding":
      return { title: "Set up your workspace", steps: ["Profile", "Team", "Finish"] };
    case "empty_state":
      return { title: "Nothing here yet", body: "Create your first item to get started.", cta: "New item" };
    case "modal":
      return { title: "Confirm action", body: "This can't be undone.", cta: "Confirm" };
    case "toast":
      return { title: "Saved", body: "Your changes are live." };
    case "command_menu":
      return { items: ["New project", "Invite teammate", "Open settings", "Search docs"] };
    default:
      return {};
  }
}

export function createNode(type: NodeType, name?: string): PageNode {
  return {
    id: uid("node"),
    type,
    name: name ?? blockMeta(type)?.label ?? type,
    props: defaultProps(type),
    style: { align: "center", density: "comfortable", background: "transparent" },
  };
}
