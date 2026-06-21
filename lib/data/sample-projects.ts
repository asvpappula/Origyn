import type { Project } from "@/lib/types";

/**
 * Seed projects so the dashboard feels alive on first run. Created client-side
 * (after hydration) so relative timestamps stay stable. Users can delete these
 * to see the empty state.
 */
export function sampleProjects(): Project[] {
  const now = Date.now();
  const iso = (daysAgo: number, hours = 0) =>
    new Date(now - daysAgo * 86_400_000 - hours * 3_600_000).toISOString();
  const userId = "demo";

  return [
    {
      id: "demo_brewline",
      userId,
      name: "Brewline",
      slug: "brewline",
      idea: "A subscription service that ships specialty single-origin coffee tuned to each member's taste profile.",
      appType: "saas_dashboard",
      stylePackId: "linear",
      status: "ready",
      readinessScore: 92,
      connectors: [
        { type: "github", status: "verified", label: "GitHub" },
        { type: "supabase", status: "verified", label: "Supabase" },
        { type: "stripe", status: "verified", label: "Stripe" },
        { type: "vercel", status: "connected", label: "Vercel" },
        { type: "resend", status: "verified", label: "Resend" },
      ],
      createdAt: iso(9),
      updatedAt: iso(0, 3),
    },
    {
      id: "demo_atlas",
      userId,
      name: "Atlas Bookings",
      slug: "atlas-bookings",
      idea: "Let independent studios take class bookings, deposits, and waitlists without a clunky scheduler.",
      appType: "booking",
      stylePackId: "stripe",
      status: "deployed",
      readinessScore: 88,
      connectors: [
        { type: "github", status: "verified", label: "GitHub" },
        { type: "supabase", status: "verified", label: "Supabase" },
        { type: "stripe", status: "verified", label: "Stripe" },
        { type: "vercel", status: "verified", label: "Vercel" },
      ],
      createdAt: iso(21),
      updatedAt: iso(2),
    },
    {
      id: "demo_loop",
      userId,
      name: "Loop CRM",
      slug: "loop-crm",
      idea: "A lightweight CRM for solo founders to track warm intros and never drop a follow-up.",
      appType: "crm",
      stylePackId: "notion",
      status: "generating",
      readinessScore: 61,
      connectors: [
        { type: "github", status: "connected", label: "GitHub" },
        { type: "supabase", status: "connected", label: "Supabase" },
        { type: "stripe", status: "not_connected", label: "Stripe" },
        { type: "vercel", status: "not_connected", label: "Vercel" },
      ],
      createdAt: iso(1, 4),
      updatedAt: iso(0, 1),
    },
    {
      id: "demo_muse",
      userId,
      name: "Muse",
      slug: "muse",
      idea: "An AI tool that turns a founder's voice note into a polished launch announcement.",
      appType: "ai_tool",
      stylePackId: "origyn_original",
      status: "draft",
      connectors: [{ type: "github", status: "not_connected", label: "GitHub" }],
      createdAt: iso(0, 6),
      updatedAt: iso(0, 6),
    },
  ];
}
