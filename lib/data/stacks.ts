export interface StackOption {
  id: string;
  label: string;
  recommended?: boolean;
}

export interface StackCategory {
  id: string;
  label: string;
  options: StackOption[];
}

/** The golden stack is pre-selected. Other options are available but the
 *  recommended path is hardened first (see docs/01-STRATEGY). */
export const STACK: StackCategory[] = [
  {
    id: "frontend",
    label: "Frontend",
    options: [
      { id: "nextjs", label: "Next.js", recommended: true },
      { id: "remix", label: "Remix" },
      { id: "vite", label: "Vite + React" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    options: [
      { id: "next-api", label: "Next.js routes", recommended: true },
      { id: "node", label: "Node + Express" },
      { id: "edge", label: "Edge functions" },
    ],
  },
  {
    id: "database",
    label: "Database",
    options: [
      { id: "supabase", label: "Supabase Postgres", recommended: true },
      { id: "postgres", label: "Postgres" },
      { id: "planetscale", label: "PlanetScale" },
    ],
  },
  {
    id: "auth",
    label: "Auth",
    options: [
      { id: "supabase-auth", label: "Supabase Auth", recommended: true },
      { id: "clerk", label: "Clerk" },
      { id: "authjs", label: "Auth.js" },
    ],
  },
  {
    id: "payments",
    label: "Payments",
    options: [
      { id: "stripe", label: "Stripe", recommended: true },
      { id: "lemonsqueezy", label: "Lemon Squeezy" },
      { id: "paddle", label: "Paddle" },
    ],
  },
  {
    id: "email",
    label: "Email",
    options: [
      { id: "resend", label: "Resend", recommended: true },
      { id: "postmark", label: "Postmark" },
      { id: "sendgrid", label: "SendGrid" },
    ],
  },
  {
    id: "storage",
    label: "Storage",
    options: [
      { id: "supabase-storage", label: "Supabase Storage", recommended: true },
      { id: "s3", label: "AWS S3" },
      { id: "uploadthing", label: "UploadThing" },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    options: [
      { id: "posthog", label: "PostHog", recommended: true },
      { id: "plausible", label: "Plausible" },
      { id: "ga", label: "Google Analytics" },
    ],
  },
  {
    id: "hosting",
    label: "Hosting",
    options: [
      { id: "vercel", label: "Vercel", recommended: true },
      { id: "netlify", label: "Netlify" },
      { id: "fly", label: "Fly.io" },
    ],
  },
  {
    id: "ai",
    label: "AI provider",
    options: [
      { id: "anthropic", label: "Anthropic", recommended: true },
      { id: "openai", label: "OpenAI" },
      { id: "none", label: "None" },
    ],
  },
];

export function goldenStack(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const cat of STACK) {
    out[cat.id] = cat.options.find((o) => o.recommended)?.id ?? cat.options[0].id;
  }
  return out;
}
