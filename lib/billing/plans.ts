/**
 * Single source of truth for Origyn's pricing + entitlements.
 * The pricing page renders from this; the server enforces limits from this.
 * Stripe price IDs are resolved at checkout time from env (added with Stripe).
 */
export type PlanId = "free" | "pro" | "studio" | "team";

export type ReadinessTier = "basic" | "full" | "advanced";

export interface PlanLimits {
  projects: number | "unlimited";
  creditsPerMonth: number; // per seat for per-seat plans
  customDomains: number;
  deploy: boolean;
  githubSync: boolean;
  readiness: ReadinessTier;
  removeBadge: boolean;
  byoKey: boolean;
  seatsIncluded: number;
  versionHistoryDays: number;
}

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  priceMonthly: number; // USD / month
  priceAnnualMonthly: number; // USD / month when billed annually
  perSeat: boolean;
  highlight?: boolean;
  trialDays?: number;
  cta: string;
  features: string[];
  limits: PlanLimits;
}

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    tagline: "For trying Origyn and building your first app.",
    priceMonthly: 0,
    priceAnnualMonthly: 0,
    perSeat: false,
    cta: "Start building",
    features: [
      "1 project",
      "50 AI credits / month",
      "Live preview + click & chat edits",
      "Community support",
    ],
    limits: {
      projects: 1,
      creditsPerMonth: 50,
      customDomains: 0,
      deploy: false,
      githubSync: false,
      readiness: "basic",
      removeBadge: false,
      byoKey: false,
      seatsIncluded: 1,
      versionHistoryDays: 7,
    },
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For founders building a launch-ready product.",
    priceMonthly: 25,
    priceAnnualMonthly: 20,
    perSeat: false,
    highlight: true,
    trialDays: 7,
    cta: "Launch with Pro",
    features: [
      "Unlimited projects",
      "400 AI credits / month",
      "Deploy to your own Vercel",
      "1 custom domain",
      "GitHub sync",
      "Full production-readiness reports",
      "Remove Origyn badge",
      "Email support",
    ],
    limits: {
      projects: "unlimited",
      creditsPerMonth: 400,
      customDomains: 1,
      deploy: true,
      githubSync: true,
      readiness: "full",
      removeBadge: true,
      byoKey: false,
      seatsIncluded: 1,
      versionHistoryDays: 30,
    },
  },
  {
    id: "studio",
    name: "Studio",
    tagline: "For power users and agencies shipping a lot.",
    priceMonthly: 69,
    priceAnnualMonthly: 57,
    perSeat: false,
    trialDays: 7,
    cta: "Choose Studio",
    features: [
      "Everything in Pro",
      "1,500 AI credits / month",
      "Bring your own AI key (uncapped)",
      "Priority generation",
      "Advanced security & readiness checks",
      "3 custom domains",
      "90-day version history",
      "Priority support",
    ],
    limits: {
      projects: "unlimited",
      creditsPerMonth: 1500,
      customDomains: 3,
      deploy: true,
      githubSync: true,
      readiness: "advanced",
      removeBadge: true,
      byoKey: true,
      seatsIncluded: 1,
      versionHistoryDays: 90,
    },
  },
  {
    id: "team",
    name: "Team",
    tagline: "For teams building together.",
    priceMonthly: 39,
    priceAnnualMonthly: 32,
    perSeat: true,
    cta: "Start with your team",
    features: [
      "Everything in Studio",
      "2,000 pooled credits / seat",
      "Shared workspace & roles",
      "Centralized billing",
      "Audit log",
      "SSO (coming soon)",
    ],
    limits: {
      projects: "unlimited",
      creditsPerMonth: 2000,
      customDomains: 5,
      deploy: true,
      githubSync: true,
      readiness: "advanced",
      removeBadge: true,
      byoKey: true,
      seatsIncluded: 2,
      versionHistoryDays: 180,
    },
  },
];

export const getPlan = (id: PlanId): Plan =>
  PLANS.find((p) => p.id === id) ?? PLANS[0];

/** Feature matrix for the comparison table on the pricing page. */
export const COMPARISON: { label: string; value: (p: Plan) => string }[] = [
  { label: "AI credits / month", value: (p) => p.limits.creditsPerMonth.toLocaleString() },
  { label: "Projects", value: (p) => (p.limits.projects === "unlimited" ? "Unlimited" : String(p.limits.projects)) },
  { label: "Deploy to Vercel", value: (p) => (p.limits.deploy ? "Yes" : "—") },
  { label: "Custom domains", value: (p) => String(p.limits.customDomains) },
  { label: "GitHub sync", value: (p) => (p.limits.githubSync ? "Yes" : "—") },
  { label: "Readiness reports", value: (p) => ({ basic: "Basic", full: "Full", advanced: "Advanced" }[p.limits.readiness]) },
  { label: "Bring your own AI key", value: (p) => (p.limits.byoKey ? "Yes" : "—") },
  { label: "Remove Origyn badge", value: (p) => (p.limits.removeBadge ? "Yes" : "—") },
  { label: "Version history", value: (p) => `${p.limits.versionHistoryDays} days` },
];
