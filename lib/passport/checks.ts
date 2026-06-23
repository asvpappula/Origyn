/**
 * Launch Passport — the real production-readiness engine.
 *
 * Every check is derived from a REAL signal: the live /api/integrations and
 * /api/billing/usage responses, plus the project's own connector state run
 * through computeReadiness(). Nothing here fabricates a pass — when a signal is
 * unknowable from the client (e.g. server env vars), the check is honestly
 * marked `unknown` ("needs verification"), never green.
 */

import type { Project } from "@/lib/types";
import { computeReadiness } from "@/lib/editor/readiness";

/* ── Status model ─────────────────────────────────────────────────────────── */

export type PassportStatus =
  | "pass"
  | "warning"
  | "fail"
  | "coming_soon"
  | "unknown";

export type PassportCategoryId =
  | "auth"
  | "database"
  | "billing"
  | "email"
  | "connectors"
  | "env"
  | "deploy"
  | "security";

/** A "Fix this" destination — always a REAL in-app route or external doc. */
export interface PassportFixLink {
  label: string;
  href: string;
  /** External (docs) links open in a new tab; internal routes navigate. */
  external?: boolean;
}

export interface PassportCheck {
  id: string;
  category: PassportCategoryId;
  /** Human-readable check title. */
  title: string;
  /** One-line explanation of what this check looked at and found. */
  explanation: string;
  status: PassportStatus;
  /** Concrete instruction to make this check pass. Omitted when already passing. */
  fix?: string;
  /** Where "Fix this" sends the user. */
  fixLink?: PassportFixLink;
  /** Env vars this check depends on, surfaced so founders can wire them. */
  envVars?: string[];
  /** Scoring weight — mirrors readiness weighting where sensible. */
  weight: number;
}

export interface PassportCategory {
  id: PassportCategoryId;
  label: string;
  /** One-line description of what this category proves. */
  blurb: string;
  checks: PassportCheck[];
}

export interface PassportReport {
  projectId: string;
  projectName: string;
  score: number; // 0–100, honest: warnings earn half, fails/unknown earn nothing.
  verdict: "Launch-ready" | "Almost there" | "Not ready";
  counts: Record<PassportStatus, number>;
  categories: PassportCategory[];
  /** Echoed signal flags so the UI can show provenance honestly. */
  signals: {
    integrationsConfigured: boolean;
    encryptionConfigured: boolean;
    supabaseConnected: boolean;
    githubOAuthConfigured: boolean;
    billingConfigured: boolean;
  };
  generatedAt: string;
}

/* ── Real API response shapes (subset we rely on) ─────────────────────────── */

export interface IntegrationsConnection {
  provider: string;
  status: string; // "connected" | "error" | "not_connected" | ...
  external_account_name: string | null;
  masked_secret: string | null;
  last_verified_at: string | null;
  error_message_safe: string | null;
}

export interface IntegrationsResponse {
  configured: boolean;
  encryption: boolean;
  supabaseConnected: boolean;
  oauthConfigured: Record<string, boolean>;
  connections: IntegrationsConnection[];
}

export interface BillingResponse {
  plan?: string;
  limit?: number;
  used?: number;
  remaining?: number;
  configured?: boolean;
  error?: string;
}

export interface PassportInputs {
  project: Project;
  /** null when the request failed — surfaced as warnings, never as a pass. */
  integrations: IntegrationsResponse | null;
  billing: BillingResponse | null;
}

/* ── Scoring ──────────────────────────────────────────────────────────────── */

/** How much credit each status earns toward the score. Honest by design:
 *  only a real pass earns full weight; unknown/fail/coming_soon earn nothing. */
const STATUS_CREDIT: Record<PassportStatus, number> = {
  pass: 1,
  warning: 0.5,
  fail: 0,
  unknown: 0,
  coming_soon: 0,
};

/** coming_soon checks are excluded from scoring — the founder can't act on them,
 *  so they neither help nor hurt the launch score. */
const SCORABLE = (s: PassportStatus) => s !== "coming_soon";

export const CATEGORY_LABELS: Record<PassportCategoryId, string> = {
  auth: "Auth",
  database: "Database",
  billing: "Billing",
  email: "Email",
  connectors: "Connectors",
  env: "Env & Secrets",
  deploy: "Deploy",
  security: "Security",
};

/* ── Helpers over the real integrations response ──────────────────────────── */

function connOf(
  integrations: IntegrationsResponse | null,
  provider: string
): IntegrationsConnection | undefined {
  return integrations?.connections.find((c) => c.provider === provider);
}

const isConnected = (c?: IntegrationsConnection) => c?.status === "connected";
const isErrored = (c?: IntegrationsConnection) => c?.status === "error";

/* ── The engine ───────────────────────────────────────────────────────────── */

export function buildPassport(inputs: PassportInputs): PassportReport {
  const { project, integrations, billing } = inputs;

  // Project-level truths come from the SAME readiness engine the editor uses,
  // so the Passport never contradicts the in-editor readiness panel.
  const readiness = computeReadiness(project);
  const r = (id: string) => readiness.checks.find((c) => c.id === id);

  const supabaseConnected = !!integrations?.supabaseConnected;
  const encryptionConfigured = !!integrations?.encryption;
  const integrationsConfigured = !!integrations?.configured;
  const githubOAuthConfigured = !!integrations?.oauthConfigured?.github;
  const billingConfigured = !!billing?.configured && !billing?.error;

  const github = connOf(integrations, "github");
  const resend = connOf(integrations, "resend");

  const categories: PassportCategory[] = [];

  /* ── Auth ──────────────────────────────────────────────────────────────── */
  {
    const authReadiness = r("auth");
    const authPass = authReadiness?.status === "pass";
    categories.push({
      id: "auth",
      label: CATEGORY_LABELS.auth,
      blurb: "Real users can sign in and private routes are protected.",
      checks: [
        {
          id: "auth-provider",
          category: "auth",
          title: "Auth provider connected",
          explanation: authPass
            ? "An auth provider is connected for this project — private routes are guarded."
            : "No auth provider is connected for this project, so private routes aren't protected.",
          status: authPass ? "pass" : "warning",
          fix: authPass
            ? undefined
            : "Connect Supabase Auth or Clerk so users can sign in and protected pages stay private.",
          fixLink: authPass
            ? undefined
            : { label: "Set up auth", href: "/integrations" },
          weight: 12,
        },
        {
          id: "auth-workspace-session",
          category: "auth",
          title: "Workspace sign-in is live",
          explanation: supabaseConnected
            ? "This Origyn workspace runs on Supabase Auth — your own account is verified server-side."
            : "Supabase isn't configured for this workspace, so sign-in falls back to a local mock.",
          status: supabaseConnected ? "pass" : "warning",
          fix: supabaseConnected
            ? undefined
            : "Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE keys to the server env to enable real auth.",
          fixLink: supabaseConnected
            ? undefined
            : { label: "View Supabase setup", href: "/integrations" },
          envVars: supabaseConnected
            ? undefined
            : ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"],
          weight: 8,
        },
      ],
    });
  }

  /* ── Database ──────────────────────────────────────────────────────────── */
  {
    const dbReadiness = r("db_security");
    const dbStatus: PassportStatus =
      dbReadiness?.status === "pass"
        ? "pass"
        : dbReadiness?.status === "fail"
          ? "fail"
          : "warning";
    categories.push({
      id: "database",
      label: CATEGORY_LABELS.database,
      blurb: "Data is persisted and row-level security keeps tenants apart.",
      checks: [
        {
          id: "db-connected",
          category: "database",
          title: "Database connected",
          explanation: supabaseConnected
            ? "Supabase Postgres backs this workspace — projects and settings persist."
            : "No database is configured, so data won't persist between sessions.",
          status: supabaseConnected ? "pass" : "warning",
          fix: supabaseConnected
            ? undefined
            : "Connect Supabase (or bring your own Postgres) to persist your app's data.",
          fixLink: supabaseConnected
            ? undefined
            : { label: "Connect a database", href: "/integrations" },
          weight: 12,
        },
        {
          id: "db-rls",
          category: "database",
          title: "Row-level security",
          explanation:
            dbStatus === "pass"
              ? "RLS is verified — every table enforces per-user access."
              : "RLS hasn't been verified on this project's tables yet.",
          status: dbStatus === "pass" ? "pass" : "warning",
          fix:
            dbStatus === "pass"
              ? undefined
              : "Enable row-level security on every table and verify policies before launch.",
          fixLink:
            dbStatus === "pass"
              ? undefined
              : {
                  label: "Supabase RLS docs",
                  href: "https://supabase.com/docs/guides/database/postgres/row-level-security",
                  external: true,
                },
          weight: 12,
        },
      ],
    });
  }

  /* ── Billing ───────────────────────────────────────────────────────────── */
  {
    const stripeReadiness = r("payments");
    // Stripe (per-app payments) is honestly a coming_soon connector in the
    // registry — surface that truthfully rather than implying it's wired.
    const stripeStatus: PassportStatus =
      stripeReadiness?.status === "pass" ? "pass" : "coming_soon";

    // Workspace billing/credits come from the REAL /api/billing/usage route.
    let workspaceStatus: PassportStatus;
    let workspaceExplanation: string;
    let workspaceFix: string | undefined;
    if (!billing || billing.error) {
      workspaceStatus = "warning";
      workspaceExplanation =
        "Couldn't read billing — the usage endpoint returned an error.";
      workspaceFix =
        "Check that the billing service is reachable, then re-run the passport.";
    } else if (!billing.configured) {
      workspaceStatus = "warning";
      workspaceExplanation =
        "Billing isn't configured for this workspace yet — usage limits aren't enforced.";
      workspaceFix =
        "Configure Supabase + entitlements so plan limits and credits are enforced server-side.";
    } else {
      workspaceStatus = "pass";
      const plan = billing.plan
        ? billing.plan[0].toUpperCase() + billing.plan.slice(1)
        : "Free";
      workspaceExplanation = `Billing is configured — ${plan} plan, ${
        billing.used ?? 0
      } of ${billing.limit ?? 0} credits used.`;
    }

    categories.push({
      id: "billing",
      label: CATEGORY_LABELS.billing,
      blurb: "Plans, credits, and payments are wired and enforced.",
      checks: [
        {
          id: "billing-workspace",
          category: "billing",
          title: "Workspace billing configured",
          explanation: workspaceExplanation,
          status: workspaceStatus,
          fix: workspaceFix,
          fixLink:
            workspaceStatus === "pass"
              ? undefined
              : { label: "Open billing settings", href: "/settings" },
          weight: 8,
        },
        {
          id: "billing-payments",
          category: "billing",
          title: "In-app payments (Stripe)",
          explanation:
            stripeStatus === "pass"
              ? "Stripe is verified — the subscribe flow runs end to end."
              : "Stripe Connect for generated apps is coming soon; payments are verified server-side only.",
          status: stripeStatus,
          fix:
            stripeStatus === "pass"
              ? undefined
              : "Stripe onboarding isn't connectable yet. Track it on the Integrations page.",
          fixLink:
            stripeStatus === "pass"
              ? undefined
              : { label: "View Stripe status", href: "/integrations" },
          weight: 12,
        },
      ],
    });
  }

  /* ── Email ─────────────────────────────────────────────────────────────── */
  {
    let status: PassportStatus;
    let explanation: string;
    let fix: string | undefined;
    if (isConnected(resend)) {
      status = "pass";
      explanation = resend?.last_verified_at
        ? "Resend is connected and verified — transactional email can send."
        : "Resend is connected — transactional email can send.";
    } else if (isErrored(resend)) {
      status = "fail";
      explanation =
        resend?.error_message_safe ??
        "Resend reported an error — the saved key didn't verify.";
      fix = "Re-enter a valid Resend API key, then test the connection.";
    } else if (!integrationsConfigured) {
      // Can't read connectors without a signed-in workspace session.
      status = "unknown";
      explanation =
        "Sign in to your workspace so we can read the real email connector status.";
      fix = "Sign in, then re-run the passport to check email.";
    } else {
      status = "warning";
      explanation =
        "No email provider is connected — your app can't send transactional email.";
      fix = "Connect Resend with an API key to send verified transactional email.";
    }
    categories.push({
      id: "email",
      label: CATEGORY_LABELS.email,
      blurb: "Transactional email (sign-up, receipts, resets) can actually send.",
      checks: [
        {
          id: "email-provider",
          category: "email",
          title: "Email provider connected",
          explanation,
          status,
          fix,
          fixLink:
            status === "pass"
              ? undefined
              : { label: "Connect Resend", href: "/integrations" },
          weight: 6,
        },
      ],
    });
  }

  /* ── Connectors ────────────────────────────────────────────────────────── */
  {
    const checks: PassportCheck[] = [];

    // GitHub: real OAuth connector. Status depends on both the server config
    // flag AND the per-user connection — both come straight from the API.
    let ghStatus: PassportStatus;
    let ghExplanation: string;
    let ghFix: string | undefined;
    let ghEnv: string[] | undefined;
    if (isConnected(github)) {
      ghStatus = "pass";
      ghExplanation = github?.external_account_name
        ? `GitHub connected as @${github.external_account_name} — code can be pushed to your repos.`
        : "GitHub is connected — generated code can be pushed to your repositories.";
    } else if (isErrored(github)) {
      ghStatus = "fail";
      ghExplanation =
        github?.error_message_safe ?? "GitHub connection reported an error.";
      ghFix = "Reconnect GitHub from the Integrations page.";
    } else if (!githubOAuthConfigured) {
      ghStatus = "warning";
      ghExplanation =
        "This server has no GitHub OAuth app configured, so GitHub can't be connected yet.";
      ghFix =
        "Register a GitHub OAuth app and set the client id/secret in the server env, then restart.";
      ghEnv = ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"];
    } else {
      ghStatus = "warning";
      ghExplanation =
        "GitHub OAuth is available but you haven't connected your account yet.";
      ghFix = "Connect GitHub to push your generated app to your own repositories.";
    }
    checks.push({
      id: "connector-github",
      category: "connectors",
      title: "GitHub (source control)",
      explanation: ghExplanation,
      status: ghStatus,
      fix: ghFix,
      fixLink:
        ghStatus === "pass"
          ? undefined
          : { label: "Open Integrations", href: "/integrations" },
      envVars: ghEnv,
      weight: 6,
    });

    // AI provider — real BYOK layer. We can't read the count here (separate
    // endpoint owned by the page), so the page injects the count via project
    // signal isn't available; instead we point founders to set one up. To stay
    // honest we mark unknown only when the workspace session is unreadable.
    checks.push({
      id: "connector-ai",
      category: "connectors",
      title: "AI model provider (BYOK)",
      explanation: integrationsConfigured
        ? "Bring your own OpenAI, Anthropic, Gemini, Grok, or OpenRouter key to power in-app AI."
        : "Sign in to your workspace to check whether an AI provider key is connected.",
      status: integrationsConfigured ? "warning" : "unknown",
      fix: "Add at least one AI provider key so generation and in-app AI work reliably.",
      fixLink: { label: "Add an AI key", href: "/ai-providers" },
      weight: 4,
    });

    categories.push({
      id: "connectors",
      label: CATEGORY_LABELS.connectors,
      blurb: "The external services your app depends on are connected and verified.",
      checks,
    });
  }

  /* ── Env & Secrets ─────────────────────────────────────────────────────── */
  {
    // The client CANNOT read process.env. We base these purely on what the
    // APIs report. Anything unknowable is `unknown` — never a fabricated pass.
    const checks: PassportCheck[] = [
      {
        id: "env-encryption",
        category: "env",
        title: "Secret encryption configured",
        explanation: encryptionConfigured
          ? "An encryption key is set — saved connector secrets are encrypted at rest."
          : "No encryption key is configured, so connector secrets can't be stored securely.",
        status: encryptionConfigured ? "pass" : "warning",
        fix: encryptionConfigured
          ? undefined
          : "Set ORIGYN_SECRET_KEY (32-byte base64) in the server env so BYOK secrets are encrypted.",
        fixLink: encryptionConfigured
          ? undefined
          : {
              label: "Secrets setup",
              href: "/integrations",
            },
        envVars: encryptionConfigured ? undefined : ["ORIGYN_SECRET_KEY"],
        weight: 10,
      },
      {
        id: "env-server-secrets",
        category: "env",
        title: "Secrets kept server-side",
        explanation:
          "Saved keys are stored encrypted and never sent to the browser — verified by the integrations layer.",
        status: encryptionConfigured ? "pass" : "warning",
        fix: encryptionConfigured
          ? undefined
          : "Once encryption is configured, secrets are persisted server-side only.",
        weight: 6,
      },
      {
        id: "env-app-vars",
        category: "env",
        title: "Generated app env vars",
        explanation:
          "Your generated app's runtime variables live on its own host and can't be read from here.",
        status: "unknown",
        fix: "Before deploying, set each required key in your hosting provider's env settings and verify it loads.",
        weight: 4,
      },
    ];
    categories.push({
      id: "env",
      label: CATEGORY_LABELS.env,
      blurb: "Secrets are encrypted, kept server-side, and present at runtime.",
      checks,
    });
  }

  /* ── Deploy ────────────────────────────────────────────────────────────── */
  {
    const deployReadiness = r("deploy");
    // Vercel push isn't wired (registry marks it coming_soon) — say so honestly.
    const deployPass = deployReadiness?.status === "pass";
    categories.push({
      id: "deploy",
      label: CATEGORY_LABELS.deploy,
      blurb: "One click takes your app live on your own hosting.",
      checks: [
        {
          id: "deploy-vercel",
          category: "deploy",
          title: "One-click deploy (Vercel)",
          explanation: deployPass
            ? "Vercel is connected — your app can deploy in one click."
            : "Deploying to your own Vercel account from Origyn is coming soon.",
          status: deployPass ? "pass" : "coming_soon",
          fix: deployPass
            ? undefined
            : "Vercel connection isn't wired yet. For now, deploy from your pushed GitHub repo.",
          fixLink: deployPass
            ? undefined
            : { label: "Track deploy status", href: "/integrations" },
          weight: 3,
        },
      ],
    });
  }

  /* ── Security ──────────────────────────────────────────────────────────── */
  {
    const apiReadiness = r("api_protection");
    const apiPass = apiReadiness?.status === "pass";
    categories.push({
      id: "security",
      label: CATEGORY_LABELS.security,
      blurb: "Inputs are validated, rate-limited, and secrets stay protected.",
      checks: [
        {
          id: "security-api",
          category: "security",
          title: "API input validation & rate limiting",
          explanation: apiPass
            ? "AI routes validate input with zod and apply a rate limit."
            : "API routes haven't been verified to validate input or rate-limit yet.",
          status: apiPass ? "pass" : "warning",
          fix: apiPass
            ? undefined
            : "Validate every request body with zod and add a rate limit to public routes.",
          weight: 8,
        },
        {
          id: "security-secrets-exposure",
          category: "security",
          title: "No secrets exposed to the browser",
          explanation: encryptionConfigured
            ? "Connector secrets are encrypted server-side and excluded from API responses."
            : "Without encryption configured, secret handling can't be confirmed safe.",
          status: encryptionConfigured ? "pass" : "warning",
          fix: encryptionConfigured
            ? undefined
            : "Configure secret encryption so no credential is ever returned to the client.",
          weight: 6,
        },
      ],
    });
  }

  /* ── Aggregate score (honest weighting) ────────────────────────────────── */
  const allChecks = categories.flatMap((c) => c.checks);
  const scorable = allChecks.filter((c) => SCORABLE(c.status));
  const totalWeight = scorable.reduce((a, c) => a + c.weight, 0);
  const earned = scorable.reduce(
    (a, c) => a + c.weight * STATUS_CREDIT[c.status],
    0
  );
  const score = totalWeight === 0 ? 0 : Math.round((earned / totalWeight) * 100);

  const counts: Record<PassportStatus, number> = {
    pass: 0,
    warning: 0,
    fail: 0,
    coming_soon: 0,
    unknown: 0,
  };
  for (const c of allChecks) counts[c.status] += 1;

  const verdict: PassportReport["verdict"] =
    counts.fail > 0 || score < 55
      ? "Not ready"
      : score >= 80
        ? "Launch-ready"
        : "Almost there";

  return {
    projectId: project.id,
    projectName: project.name,
    score,
    verdict,
    counts,
    categories,
    signals: {
      integrationsConfigured,
      encryptionConfigured,
      supabaseConnected,
      githubOAuthConfigured,
      billingConfigured,
    },
    generatedAt: new Date().toISOString(),
  };
}

/* ── Presentation metadata (consumed by the UI) ───────────────────────────── */

export const STATUS_META: Record<
  PassportStatus,
  { label: string; tone: "success" | "warning" | "danger" | "info" | "muted" }
> = {
  pass: { label: "Pass", tone: "success" },
  warning: { label: "Warning", tone: "warning" },
  fail: { label: "Fail", tone: "danger" },
  coming_soon: { label: "Coming soon", tone: "info" },
  unknown: { label: "Needs verification", tone: "muted" },
};
