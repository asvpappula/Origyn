import {
  Github,
  Triangle,
  Database,
  Fingerprint,
  CreditCard,
  Mail,
  HardDrive,
  BarChart3,
  Sparkles,
  Server,
  type LucideIcon,
} from "lucide-react";
import type { ConnectorType } from "@/lib/types";

export type ConnectorCategory =
  | "source"
  | "hosting"
  | "database"
  | "auth"
  | "payments"
  | "email"
  | "storage"
  | "analytics"
  | "ai";

export interface ConnectorMeta {
  type: ConnectorType;
  label: string;
  category: ConnectorCategory;
  icon: LucideIcon;
  description: string;
  /** Whether the golden-stack flow requires it by default. */
  required: boolean;
}

export const CONNECTORS: ConnectorMeta[] = [
  { type: "github", label: "GitHub", category: "source", icon: Github, description: "Your code, versioned and yours.", required: true },
  { type: "vercel", label: "Vercel", category: "hosting", icon: Triangle, description: "One-click deploys to your account.", required: true },
  { type: "supabase", label: "Supabase", category: "database", icon: Database, description: "Postgres, auth, and storage with RLS.", required: true },
  { type: "postgres", label: "Postgres", category: "database", icon: Server, description: "Bring your own Postgres database.", required: false },
  { type: "clerk", label: "Clerk", category: "auth", icon: Fingerprint, description: "Drop-in auth and user management.", required: false },
  { type: "stripe", label: "Stripe", category: "payments", icon: CreditCard, description: "Subscriptions and one-time payments.", required: true },
  { type: "resend", label: "Resend", category: "email", icon: Mail, description: "Transactional email that lands.", required: false },
  { type: "storage", label: "Storage", category: "storage", icon: HardDrive, description: "File uploads and signed URLs.", required: false },
  { type: "analytics", label: "Analytics", category: "analytics", icon: BarChart3, description: "Product analytics and events.", required: false },
  { type: "anthropic", label: "Anthropic", category: "ai", icon: Sparkles, description: "Claude models for in-app AI.", required: false },
  { type: "openai", label: "OpenAI", category: "ai", icon: Sparkles, description: "GPT models for in-app AI.", required: false },
];

export const connectorByType = (t: ConnectorType): ConnectorMeta | undefined =>
  CONNECTORS.find((c) => c.type === t);

export const connectorStatusMeta: Record<
  string,
  { label: string; tone: "muted" | "info" | "origin" | "success" | "danger" }
> = {
  not_connected: { label: "Not connected", tone: "muted" },
  connecting: { label: "Connecting", tone: "info" },
  connected: { label: "Connected", tone: "origin" },
  verified: { label: "Verified", tone: "success" },
  error: { label: "Error", tone: "danger" },
};
