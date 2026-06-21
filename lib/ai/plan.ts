import type { AppType, ProjectPlan } from "@/lib/types";

/**
 * Deterministic idea-enhancer. Produces a believable product plan from a rough
 * idea so the creation flow works with no API key. The real path runs through
 * the provider abstraction; this is the offline brain.
 */
export function generatePlan(idea: string, appType?: AppType): ProjectPlan {
  const subject = extractSubject(idea);
  const audience = guessAudience(idea, appType);

  return {
    improvedIdea: improve(idea, subject, audience),
    targetCustomer: audience,
    personas: [
      {
        name: "The hands-on founder",
        role: "Solo founder / operator",
        pain: `Spends hours stitching tools together to manage ${subject}.`,
        goal: "Launch fast and look credible to customers.",
      },
      {
        name: "The early customer",
        role: audience,
        pain: `Current options for ${subject} are clunky or overkill.`,
        goal: "Get value in minutes without a sales call.",
      },
    ],
    features: [
      { title: "Account & auth", description: "Secure sign-in with email and OAuth.", included: true },
      { title: `${capitalize(subject)} dashboard`, description: `A clear home for everything around ${subject}.`, included: true },
      { title: "Billing & subscriptions", description: "Take recurring payments from day one.", included: true },
      { title: "Notifications", description: "Email updates for the moments that matter.", included: true },
      { title: "Team workspaces", description: "Invite collaborators with roles.", included: false },
      { title: "Public API", description: "Let power users automate their workflow.", included: false },
    ],
    pages: [
      { name: "Landing", purpose: "Explain the value and convert visitors." },
      { name: "Dashboard", purpose: `The core ${subject} workspace.` },
      { name: "Pricing", purpose: "Plans and the path to paid." },
      { name: "Settings", purpose: "Account, billing, and preferences." },
    ],
    entities: [
      { name: "User", fields: ["id", "email", "name", "createdAt"] },
      { name: entityName(subject), fields: ["id", "ownerId", "title", "status", "createdAt"] },
      { name: "Subscription", fields: ["id", "userId", "plan", "status", "renewsAt"] },
    ],
    monetization: [
      "Monthly subscription with a free starter tier",
      "Annual plan at a discount to improve retention",
      "Usage-based add-ons for heavy accounts",
    ],
    launchChecklist: [
      { label: "Wire auth and protect private routes", done: false },
      { label: "Connect Stripe and verify a test subscription", done: false },
      { label: "Enable database row-level security", done: false },
      { label: "Add transactional email", done: false },
      { label: "Deploy to a custom domain", done: false },
    ],
  };
}

function extractSubject(idea: string): string {
  const cleaned = idea
    .toLowerCase()
    .replace(/^(a|an|the)\s+/i, "")
    .replace(/\b(app|platform|tool|service|website|saas|product)\b/g, "")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "your workflow";
  return words.slice(0, 4).join(" ");
}

function guessAudience(idea: string, appType?: AppType): string {
  const i = idea.toLowerCase();
  if (/studio|gym|salon|class|coach/.test(i)) return "independent studios and coaches";
  if (/restaurant|cafe|food|menu/.test(i)) return "small food businesses";
  if (/freelanc|agency|client/.test(i)) return "freelancers and small agencies";
  if (/developer|api|engineer|code/.test(i)) return "developers";
  if (/store|shop|commerce|product/.test(i)) return "online sellers";
  if (appType === "crm") return "sales-led small teams";
  if (appType === "fintech") return "finance-savvy operators";
  return "early-stage founders and small teams";
}

function improve(idea: string, subject: string, audience: string): string {
  const core = idea.trim().replace(/\.$/, "");
  return `${capitalize(core)} — a focused product for ${audience}, organized around ${subject}, that gets someone to real value in minutes and can take payment on day one.`;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** A clean, single-noun PascalCase entity name from a multi-word subject. */
function entityName(subject: string): string {
  const stop = new Set(["for", "and", "the", "a", "an", "of", "to", "with", "my"]);
  const word = subject.split(/\s+/).find((w) => w.length > 2 && !stop.has(w));
  return word ? capitalize(word) : "Record";
}
