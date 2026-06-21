import { NextResponse } from "next/server";
import { z } from "zod";
import { generatePlan } from "@/lib/ai/plan";
import { rateLimit } from "@/lib/ai/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { consumeCredits } from "@/lib/billing/entitlements";
import type { AppType } from "@/lib/types";

export const runtime = "nodejs";

const Body = z.object({
  idea: z.string().min(3).max(2000),
  appType: z.string().max(40).optional(),
});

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
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    const credit = await consumeCredits(user.id, "plan");
    if (!credit.ok) {
      return NextResponse.json(
        { error: "out_of_credits", plan: credit.plan, limit: credit.limit, remaining: credit.remaining },
        { status: 402 }
      );
    }
    remaining = credit.remaining;
  }

  const plan = generatePlan(parsed.data.idea, parsed.data.appType as AppType | undefined);
  return NextResponse.json({ plan, remaining });
}
