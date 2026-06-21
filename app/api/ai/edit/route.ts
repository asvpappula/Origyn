import { NextResponse } from "next/server";
import { z } from "zod";
import { simulate, type SimContext } from "@/lib/ai/simulate";
import { rateLimit } from "@/lib/ai/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { consumeCredits } from "@/lib/billing/entitlements";

export const runtime = "nodejs";

// Loose context validation — the node tree is large and structural.
// TODO(security): tighten with a recursive PageNode schema.
const Body = z.object({
  command: z.string().min(1).max(2000),
  context: z.object({
    pages: z.array(z.any()),
    currentPageId: z.string().nullable(),
    selectedNode: z.any().nullable(),
    theme: z.any(),
  }),
});

export async function POST(req: Request) {
  const clientId =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  if (!rateLimit(`edit:${clientId}`).ok) {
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

  // Auth + credit enforcement (only when Supabase is configured).
  let remaining: number | undefined;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    const credit = await consumeCredits(user.id, "edit");
    if (!credit.ok) {
      return NextResponse.json(
        { error: "out_of_credits", plan: credit.plan, limit: credit.limit, remaining: credit.remaining },
        { status: 402 }
      );
    }
    remaining = credit.remaining;
  }

  const patch = simulate(parsed.data.command, parsed.data.context as SimContext);
  return NextResponse.json({ patch, remaining });
}
