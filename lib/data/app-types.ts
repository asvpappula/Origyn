import {
  LayoutDashboard,
  Sparkles,
  Store,
  Banknote,
  Users,
  Briefcase,
  MessageSquare,
  CalendarDays,
  Wrench,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import type { AppType } from "@/lib/types";

export interface AppTypeMeta {
  id: AppType;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const APP_TYPES: AppTypeMeta[] = [
  { id: "saas_dashboard", label: "SaaS dashboard", description: "Auth, billing, and a data-rich admin.", icon: LayoutDashboard },
  { id: "ai_tool", label: "AI tool", description: "Prompt in, magic out, usage metered.", icon: Sparkles },
  { id: "marketplace", label: "Marketplace", description: "Two-sided supply, demand, and payments.", icon: Store },
  { id: "fintech", label: "Fintech", description: "Money movement with trust and rigor.", icon: Banknote },
  { id: "crm", label: "CRM", description: "Pipelines, contacts, and follow-ups.", icon: Users },
  { id: "portfolio", label: "Portfolio", description: "A striking, fast personal showcase.", icon: Briefcase },
  { id: "social", label: "Social app", description: "Feeds, profiles, and interactions.", icon: MessageSquare },
  { id: "booking", label: "Booking app", description: "Availability, scheduling, reminders.", icon: CalendarDays },
  { id: "internal_tool", label: "Internal tool", description: "Ops dashboards your team will love.", icon: Wrench },
  { id: "mobile_first", label: "Mobile-first", description: "Thumb-friendly, installable, fast.", icon: Smartphone },
];

export const appTypeById = (id?: AppType): AppTypeMeta | undefined =>
  APP_TYPES.find((a) => a.id === id);
