/**
 * Client-safe metadata for AI providers and connectors. NO secrets, NO endpoints
 * that take keys — display + setup info only. The server-side test logic lives in
 * lib/integrations/test.ts (server-only).
 */

// ── AI model providers (BYOK) ───────────────────────────────────────────────
export type AiProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "groq"
  | "xai"
  | "openrouter";

export interface AiModel {
  id: string;
  label: string;
}

export interface AiProviderDef {
  id: AiProviderId;
  name: string;
  blurb: string;
  keyPlaceholder: string;
  keyHint: string;
  keysUrl: string;
  models: AiModel[];
  defaultModel: string;
  /** Optional brand-logo slug for <ConnectorLogo> (simple-icons). Falls back to
   *  the id, then to a generic mark when no safe brand icon exists. */
  logoSlug?: string;
}

export const AI_PROVIDERS: AiProviderDef[] = [
  {
    id: "anthropic",
    name: "Anthropic",
    blurb: "Claude models — strong reasoning and long context.",
    keyPlaceholder: "sk-ant-…",
    keyHint: "Starts with sk-ant-",
    keysUrl: "https://console.anthropic.com/settings/keys",
    models: [
      { id: "claude-opus-4-8", label: "Claude Opus 4.8" },
      { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
      { id: "claude-haiku-4-5", label: "Claude Haiku 4.5" },
    ],
    defaultModel: "claude-sonnet-4-6",
  },
  {
    id: "openai",
    name: "OpenAI",
    blurb: "GPT models — broad capability and tooling.",
    keyPlaceholder: "sk-…",
    keyHint: "Starts with sk- or sk-proj-",
    keysUrl: "https://platform.openai.com/api-keys",
    models: [
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4o-mini", label: "GPT-4o mini" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 mini" },
    ],
    defaultModel: "gpt-4o-mini",
  },
  {
    id: "google",
    name: "Google Gemini",
    blurb: "Gemini models — fast, multimodal, generous free tier.",
    keyPlaceholder: "AIza…",
    keyHint: "From Google AI Studio",
    keysUrl: "https://aistudio.google.com/app/apikey",
    models: [
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
      { id: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
    ],
    defaultModel: "gemini-2.0-flash",
  },
  {
    id: "groq",
    name: "Groq",
    blurb: "Open models on Groq's LPU — very fast inference, low cost.",
    keyPlaceholder: "gsk_…",
    keyHint: "Starts with gsk_",
    keysUrl: "https://console.groq.com/keys",
    models: [
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B Versatile" },
      { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B Instant" },
      { id: "mixtral-8x7b-32768", label: "Mixtral 8x7B" },
    ],
    defaultModel: "llama-3.3-70b-versatile",
  },
  {
    id: "xai",
    name: "xAI Grok",
    blurb: "Grok models from xAI.",
    keyPlaceholder: "xai-…",
    keyHint: "Starts with xai-",
    keysUrl: "https://console.x.ai",
    models: [
      { id: "grok-2", label: "Grok 2" },
      { id: "grok-2-mini", label: "Grok 2 mini" },
    ],
    defaultModel: "grok-2",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    blurb: "One key, hundreds of models routed across providers.",
    keyPlaceholder: "sk-or-…",
    keyHint: "Starts with sk-or-",
    keysUrl: "https://openrouter.ai/keys",
    models: [
      { id: "anthropic/claude-sonnet-4", label: "Claude Sonnet 4" },
      { id: "openai/gpt-4o", label: "GPT-4o" },
      { id: "google/gemini-2.0-flash-001", label: "Gemini 2.0 Flash" },
    ],
    defaultModel: "anthropic/claude-sonnet-4",
  },
];

export const getAiProvider = (id: string): AiProviderDef | undefined =>
  AI_PROVIDERS.find((p) => p.id === id);

// ── Connectors ──────────────────────────────────────────────────────────────
export type ConnectorCategory =
  | "Core"
  | "Payments"
  | "Email"
  | "Communication"
  | "Data"
  | "Cloud";

export type ConnectorMethod =
  | "api_key"
  | "oauth"
  | "service_role"
  | "custom"
  | "workspace";

/** How real the connector is *right now*:
 *  - "api_key": fully working — save a key, verified server-side.
 *  - "workspace": this Origyn workspace's own connection (status from env).
 *  - "coming_soon": honest stub — real setup info, but not connectable yet. */
export type ConnectorAvailability = "api_key" | "oauth" | "workspace" | "coming_soon";

export interface ConnectorScope {
  label: string;
  why: string;
}

export interface ConnectorDef {
  id: string;
  name: string;
  category: ConnectorCategory;
  method: ConnectorMethod;
  availability: ConnectorAvailability;
  blurb: string;
  scopes: ConnectorScope[];
  docsUrl: string;
  setup: string[];
  keyPlaceholder?: string;
  /** Optional brand-logo slug for <ConnectorLogo> (simple-icons). Falls back to
   *  the id, then to a generic mark when no safe brand icon exists. */
  logoSlug?: string;
}

export const CONNECTORS: ConnectorDef[] = [
  {
    id: "supabase",
    name: "Supabase",
    category: "Core",
    method: "workspace",
    availability: "workspace",
    blurb: "Auth, Postgres, and storage that power your Origyn workspace.",
    scopes: [
      { label: "Database", why: "Stores your projects, settings, and secrets." },
      { label: "Auth", why: "Signs you in and enforces row-level security." },
    ],
    docsUrl: "https://supabase.com/dashboard",
    setup: [
      "This workspace already runs on Supabase.",
      "Per-project Supabase connections (for generated apps) are coming soon.",
    ],
  },
  {
    id: "resend",
    name: "Resend",
    category: "Email",
    method: "api_key",
    availability: "api_key",
    blurb: "Send transactional email from your apps.",
    keyPlaceholder: "re_…",
    scopes: [
      { label: "Domains: read", why: "Verifies the key and lists your sending domains." },
    ],
    docsUrl: "https://resend.com/api-keys",
    setup: [
      "Create an API key at resend.com → API Keys.",
      "Paste it here — we verify it against Resend and store it encrypted.",
    ],
  },
  {
    id: "github",
    name: "GitHub",
    category: "Core",
    method: "oauth",
    availability: "oauth",
    blurb: "Push generated code to your own repositories.",
    scopes: [
      { label: "repo", why: "Create repos and push your generated app." },
      { label: "read:user", why: "Confirms which GitHub account is connected." },
    ],
    docsUrl: "https://github.com/settings/developers",
    setup: [
      "Create a GitHub OAuth App at github.com/settings/developers → New OAuth App.",
      "Set the Authorization callback URL to the one shown below.",
      "Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to the server env, then restart.",
    ],
  },
  {
    id: "vercel",
    name: "Vercel",
    category: "Core",
    method: "oauth",
    availability: "coming_soon",
    blurb: "Deploy your apps to your own Vercel account.",
    scopes: [
      { label: "deployments", why: "Create and read deployments for your project." },
      { label: "projects", why: "Pick the project to deploy to." },
    ],
    docsUrl: "https://vercel.com/account/tokens",
    setup: ["OAuth / access-token connection is coming soon."],
  },
  {
    id: "stripe",
    name: "Stripe",
    category: "Payments",
    method: "oauth",
    availability: "coming_soon",
    blurb: "Take payments in your generated apps (test mode first).",
    scopes: [
      { label: "Account: read", why: "Verifies the connected Stripe account." },
      { label: "Products/prices", why: "Wires up plans in your app." },
    ],
    docsUrl: "https://dashboard.stripe.com/apikeys",
    setup: ["Stripe Connect onboarding is coming soon. Payments are verified server-side only."],
  },
  {
    id: "slack",
    name: "Slack",
    category: "Communication",
    method: "oauth",
    availability: "coming_soon",
    blurb: "Send build and deploy notifications to a channel.",
    scopes: [
      { label: "channels:read", why: "Lists channels you can post to." },
      { label: "chat:write", why: "Sends notifications (only with your approval)." },
    ],
    docsUrl: "https://api.slack.com/apps",
    setup: ["Slack OAuth app connection is coming soon."],
  },
  {
    id: "snowflake",
    name: "Snowflake",
    category: "Data",
    method: "custom",
    availability: "coming_soon",
    blurb: "Connect a warehouse for data-backed apps.",
    scopes: [
      { label: "USAGE on warehouse", why: "Runs a safe check query to verify access." },
      { label: "Read role/db/schema", why: "Confirms the connection target is valid." },
    ],
    docsUrl: "https://docs.snowflake.com",
    setup: ["Key-pair / OAuth connection is coming soon. Credentials are never exposed to the browser."],
  },
  {
    id: "aws",
    name: "AWS",
    category: "Cloud",
    method: "custom",
    availability: "coming_soon",
    blurb: "Least-privilege access to S3, Bedrock, Lambda, and more.",
    scopes: [
      { label: "sts:GetCallerIdentity", why: "Safely verifies the connected account." },
      { label: "Service scopes later", why: "You grant S3/Bedrock/etc. only when needed." },
    ],
    docsUrl: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html",
    setup: [
      "IAM-role / OIDC connection is coming soon — never root credentials.",
      "We'll verify with sts:GetCallerIdentity and store secrets encrypted.",
    ],
  },
];

export const getConnector = (id: string): ConnectorDef | undefined =>
  CONNECTORS.find((c) => c.id === id);

export const CONNECTOR_CATEGORIES: ConnectorCategory[] = [
  "Core",
  "Payments",
  "Email",
  "Communication",
  "Data",
  "Cloud",
];
