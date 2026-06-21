/**
 * Origyn canonical domain model.
 * This is the single source of truth for the editor's state shape.
 * lib/db/schema.ts mirrors it for Postgres/Supabase persistence.
 */

export type ExperienceLevel = "non_technical" | "some_technical" | "developer";

export type ProjectGoal =
  | "launch_startup"
  | "validate_idea"
  | "internal_tool"
  | "client_work"
  | "learning";

export type ProjectStatus =
  | "draft"
  | "planning"
  | "generating"
  | "ready"
  | "deployed"
  | "error";

export type AppType =
  | "saas_dashboard"
  | "ai_tool"
  | "marketplace"
  | "fintech"
  | "crm"
  | "portfolio"
  | "social"
  | "booking"
  | "internal_tool"
  | "mobile_first";

/** Visual aesthetic packs (distinct from AppType archetype). */
export type StylePackId =
  | "luxury_minimal"
  | "yc_saas"
  | "linear"
  | "vercel"
  | "stripe"
  | "notion"
  | "origyn_original";

export type ConnectorType =
  | "github"
  | "vercel"
  | "supabase"
  | "postgres"
  | "stripe"
  | "resend"
  | "clerk"
  | "openai"
  | "anthropic"
  | "analytics"
  | "storage";

export type ConnectorStatus =
  | "not_connected"
  | "connecting"
  | "connected"
  | "verified"
  | "error";

/* ── Node model: what the live preview renders and the inspector edits ── */

export type NodeType =
  | "navbar"
  | "hero"
  | "feature_cards"
  | "pricing"
  | "dashboard"
  | "sidebar"
  | "table"
  | "form"
  | "auth"
  | "settings"
  | "analytics_card"
  | "modal"
  | "empty_state"
  | "onboarding"
  | "toast"
  | "command_menu"
  | "cta"
  | "stat"
  | "section"
  | "text";

export interface NodeStyle {
  align?: "left" | "center" | "right";
  theme?: "light" | "dark" | "inherit";
  density?: "compact" | "comfortable" | "spacious";
  radius?: "none" | "sm" | "md" | "lg" | "full";
  accent?: string;
  background?: "transparent" | "muted" | "card" | "gradient" | "grid";
  [key: string]: unknown;
}

export interface PageNode {
  id: string;
  type: NodeType;
  name: string;
  props: Record<string, unknown>;
  style: NodeStyle;
  children?: PageNode[];
  locked?: boolean;
}

export interface Page {
  id: string;
  projectId: string;
  name: string;
  path: string;
  order: number;
  isHome: boolean;
  tree: PageNode[];
  createdAt: string;
  updatedAt: string;
}

/* ── Brand & plan ── */

export interface BrandColor {
  name: string;
  value: string; // hex or hsl token
}

export interface BrandKit {
  id: string;
  projectId: string;
  name: string;
  colors: BrandColor[];
  typography: { display: string; body: string; mono: string };
  radius: number;
  shadow: "none" | "soft" | "elevated";
  motion: "calm" | "lively" | "snappy";
  personality: string[];
}

export interface Persona {
  name: string;
  role: string;
  pain: string;
  goal: string;
}

export interface PlanFeature {
  title: string;
  description: string;
  included: boolean;
}

export interface ProjectPlan {
  improvedIdea: string;
  targetCustomer: string;
  personas: Persona[];
  features: PlanFeature[];
  pages: { name: string; purpose: string }[];
  entities: { name: string; fields: string[] }[];
  monetization: string[];
  launchChecklist: { label: string; done: boolean }[];
}

/* ── Connectors ── */

export interface Connector {
  id: string;
  projectId: string;
  type: ConnectorType;
  label: string;
  status: ConnectorStatus;
  required: boolean;
  /** Non-secret config only. Secrets live in a server-side vault (TODO). */
  config?: Record<string, unknown>;
  lastCheckedAt?: string;
}

/* ── Production readiness ── */

export type ReadinessStatus = "pass" | "warn" | "fail" | "pending" | "skipped";

export type ReadinessCategoryId =
  | "auth"
  | "api_protection"
  | "db_security"
  | "payments"
  | "env_vars"
  | "secrets"
  | "responsive"
  | "accessibility"
  | "performance"
  | "broken_links"
  | "error_states"
  | "loading_states"
  | "tests"
  | "deploy";

export interface ReadinessCheck {
  id: ReadinessCategoryId;
  label: string;
  status: ReadinessStatus;
  weight: number;
  note: string;
  blockers?: string[];
}

export interface ReadinessReport {
  id: string;
  projectId: string;
  score: number; // 0–100, honest: a skipped/failed check caps it.
  checks: ReadinessCheck[];
  createdAt: string;
}

/* ── Versions & chat ── */

export type VersionAuthor = "user" | "ai" | "system";

export interface Version {
  id: string;
  projectId: string;
  label: string;
  summary: string;
  author: VersionAuthor;
  parentVersionId?: string;
  snapshot: { pages: Page[] };
  createdAt: string;
}

export type ChatRole = "user" | "assistant" | "system";
export type ChatKind = "message" | "edit" | "variation" | "explain";

export interface ChatMessage {
  id: string;
  projectId: string;
  role: ChatRole;
  kind: ChatKind;
  content: string;
  targetNodeId?: string;
  diffSummary?: string;
  createdAt: string;
}

/* ── Project & user ── */

export interface Project {
  id: string;
  userId: string;
  name: string;
  slug: string;
  idea: string;
  appType?: AppType;
  stylePackId?: StylePackId;
  status: ProjectStatus;
  readinessScore?: number;
  plan?: ProjectPlan;
  currentVersionId?: string;
  /** Denormalized connector states for dashboard previews. The canonical
   *  source remains the connectors table; this is a convenience for the UI. */
  connectors?: { type: ConnectorType; status: ConnectorStatus; label: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  experienceLevel?: ExperienceLevel;
  goal?: ProjectGoal;
  building?: string;
  createdAt: string;
}
