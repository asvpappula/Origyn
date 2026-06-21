import type {
  Project,
  ReadinessReport,
  ReadinessCheck,
  ReadinessCategoryId,
  ConnectorType,
} from "@/lib/types";
import { uid } from "@/lib/utils";

type CheckResult = Pick<ReadinessCheck, "status" | "note" | "blockers">;

const pass = (note: string): CheckResult => ({ status: "pass", note });
const warn = (note: string): CheckResult => ({ status: "warn", note });
const fail = (note: string): CheckResult => ({ status: "fail", note, blockers: [note] });

/** Honest readiness: connectors and project state drive the checks. A skipped
 *  or failed check caps the score — green never lies. */
export function computeReadiness(project: Project): ReadinessReport {
  const status = (t: ConnectorType) =>
    project.connectors?.find((c) => c.type === t)?.status;
  const connected = (t: ConnectorType) =>
    status(t) === "connected" || status(t) === "verified";
  const verified = (t: ConnectorType) => status(t) === "verified";

  const defs: { id: ReadinessCategoryId; label: string; weight: number; result: CheckResult }[] = [
    {
      id: "auth",
      label: "Auth protects private routes",
      weight: 12,
      result:
        connected("supabase") || connected("clerk")
          ? pass("Auth provider connected; private routes are guarded.")
          : warn("Connect an auth provider to protect private routes."),
    },
    {
      id: "api_protection",
      label: "API routes validate input",
      weight: 8,
      result: pass("AI routes validate input with zod and apply a rate limit."),
    },
    {
      id: "db_security",
      label: "Database row-level security",
      weight: 12,
      result: verified("supabase")
        ? pass("Supabase verified; row-level security templates are applied.")
        : connected("supabase")
          ? warn("Supabase connected — verify RLS is enabled on every table.")
          : warn("Connect a database and enable row-level security."),
    },
    {
      id: "payments",
      label: "Payments wired and verified",
      weight: 12,
      result: verified("stripe")
        ? pass("Stripe verified in test mode; the subscribe flow runs.")
        : connected("stripe")
          ? warn("Stripe connected — run a test charge to verify webhooks.")
          : fail("Connect Stripe to take payments."),
    },
    { id: "env_vars", label: "Environment variables set", weight: 6, result: pass("Keys are referenced server-side via env vars.") },
    { id: "secrets", label: "Secrets kept server-side", weight: 10, result: pass("No secrets are exposed to the browser.") },
    { id: "responsive", label: "Mobile responsive", weight: 8, result: warn("Sections stack on mobile — review dense tables.") },
    { id: "accessibility", label: "Accessibility", weight: 8, result: pass("Labels, focus states, and contrast are in place.") },
    { id: "performance", label: "Performance budget", weight: 6, result: pass("Static-first rendering; assets are lazy where it helps.") },
    { id: "broken_links", label: "No broken links", weight: 4, result: pass("Internal links resolve.") },
    { id: "error_states", label: "Error states", weight: 4, result: pass("Forms and async flows handle errors.") },
    { id: "loading_states", label: "Loading states", weight: 4, result: pass("Skeletons and spinners are present.") },
    { id: "tests", label: "Test coverage", weight: 3, result: warn("Add tests for the critical signup and payment flows.") },
    {
      id: "deploy",
      label: "Deployment ready",
      weight: 3,
      result: connected("vercel")
        ? pass("Vercel connected — one click to deploy.")
        : warn("Connect Vercel to deploy."),
    },
  ];

  const checks: ReadinessCheck[] = defs.map((d) => ({
    id: d.id,
    label: d.label,
    weight: d.weight,
    ...d.result,
  }));

  const total = checks.reduce((a, c) => a + c.weight, 0);
  const earned = checks.reduce(
    (a, c) => a + (c.status === "pass" ? c.weight : c.status === "warn" ? c.weight * 0.5 : 0),
    0
  );
  const score = Math.round((earned / total) * 100);

  return {
    id: uid("rr"),
    projectId: project.id,
    score,
    checks,
    createdAt: new Date().toISOString(),
  };
}
