import { NextResponse } from "next/server";
import { z } from "zod";
import { generatePlan } from "@/lib/ai/plan";
import { rateLimit } from "@/lib/ai/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { consumeCredits } from "@/lib/billing/entitlements";
import { resolveActiveProvider } from "@/lib/integrations/ai-providers";
import { extractJson } from "@/lib/ai/provider";
import type { AppType, ProjectPlan } from "@/lib/types";

export const runtime = "nodejs";

const Body = z.object({
  idea: z.string().min(3).max(2000),
  appType: z.string().max(40).optional(),
});

/** Strict shape we accept back from a live model before trusting it as a plan.
 *  Anything that doesn't match falls back to the deterministic generator. */
const PlanSchema = z.object({
  improvedIdea: z.string().min(1),
  targetCustomer: z.string().min(1),
  personas: z
    .array(
      z.object({
        name: z.string(),
        role: z.string(),
        pain: z.string(),
        goal: z.string(),
      })
    )
    .min(1),
  features: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
        included: z.boolean(),
      })
    )
    .min(1),
  pages: z
    .array(z.object({ name: z.string(), purpose: z.string() }))
    .min(1),
  entities: z
    .array(z.object({ name: z.string(), fields: z.array(z.string()) }))
    .min(1),
  monetization: z.array(z.string()).min(1),
  launchChecklist: z
    .array(z.object({ label: z.string(), done: z.boolean() }))
    .min(1),
});

const SYSTEM_PROMPT =
  "You are a senior product strategist for an AI app builder. Given a rough " +
  "product idea, return a concrete launch plan. Respond with ONLY a JSON object " +
  "(no prose, no markdown fences) matching exactly these keys: improvedIdea " +
  "(string), targetCustomer (string), personas (array of {name, role, pain, " +
  "goal}), features (array of {title, description, included:boolean}), pages " +
  "(array of {name, purpose}), entities (array of {name, fields:string[]}), " +
  "monetization (string[]), launchChecklist (array of {label, done:boolean}). " +
  "Provide 2-3 personas, 5-7 features, 3-5 pages, 2-4 entities.";

export async function POST(req: Request) {
  const clientId =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  if (!rateLimit(`plan:${clientId}`).ok) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  let remaining: number | undefined;
  let userId: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    userId = user.id;
    const credit = await consumeCredits(user.id, "plan");
    if (!credit.ok) {
      return NextResponse.json(
        { error: "out_of_credits", plan: credit.plan, limit: credit.limit, remaining: credit.remaining },
        { status: 402 }
      );
    }
    remaining = credit.remaining;
  }

  const appType = parsed.data.appType as AppType | undefined;

  // Try the user's BYOK / workspace provider; fall back to the deterministic
  // generator (clearly flagged simulated) on no key, parse error, or network
  // failure so the flow never hard-fails.
  const { provider } = await resolveActiveProvider(userId);
  if (provider) {
    try {
      const prompt =
        `Product idea: ${parsed.data.idea}` +
        (appType ? `\nApp type: ${appType}` : "");
      const text = await provider.complete(prompt, { system: SYSTEM_PROMPT });
      const candidate = extractJson(text);
      const valid = PlanSchema.safeParse(candidate);
      if (valid.success) {
        return NextResponse.json({
          plan: valid.data as ProjectPlan,
          remaining,
          simulated: false,
        });
      }
    } catch {
      // fall through to simulation
    }
  }

  const plan = generatePlan(parsed.data.idea, appType);
  return NextResponse.json({ plan, remaining, simulated: true });
}
