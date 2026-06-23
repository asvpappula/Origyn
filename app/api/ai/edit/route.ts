import { NextResponse } from "next/server";
import { z } from "zod";
import { simulate, type SimContext } from "@/lib/ai/simulate";
import { rateLimit } from "@/lib/ai/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { consumeCredits } from "@/lib/billing/entitlements";
import { resolveActiveProvider } from "@/lib/integrations/ai-providers";
import { extractJson } from "@/lib/ai/provider";
import type { AiPatch } from "@/lib/store/editor-store";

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

/** A live model may only return theme-level changes plus a summary/label/chat.
 *  Structural page-tree edits stay with the deterministic simulator, which is
 *  more reliable and cannot corrupt the document. */
const ThemePatchSchema = z.object({
  mode: z.enum(["light", "dark"]).optional(),
  accent: z
    .string()
    .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/)
    .optional(),
  radius: z.number().min(0).max(48).optional(),
  density: z.enum(["compact", "comfortable", "spacious"]).optional(),
  font: z.enum(["sans", "serif", "mono"]).optional(),
  animate: z.boolean().optional(),
});

const EditPatchSchema = z.object({
  theme: ThemePatchSchema.optional(),
  summary: z.string().min(1).max(280),
  label: z.string().min(1).max(60),
  chat: z.string().min(1).max(1000).optional(),
});

const SYSTEM_PROMPT =
  "You are an in-app design assistant for a website builder. The user gives a " +
  "natural-language instruction. Return ONLY a JSON object (no prose, no " +
  "markdown fences) with: theme (optional object with any of mode " +
  "('light'|'dark'), accent (hex like #2563eb), radius (number px), density " +
  "('compact'|'comfortable'|'spacious'), font ('sans'|'serif'|'mono'), animate " +
  "(boolean)), summary (one short sentence describing the change), label (2-4 " +
  "word chip), and chat (a friendly reply to the user). Only include theme keys " +
  "you intend to change.";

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
    const credit = await consumeCredits(user.id, "edit");
    if (!credit.ok) {
      return NextResponse.json(
        { error: "out_of_credits", plan: credit.plan, limit: credit.limit, remaining: credit.remaining },
        { status: 402 }
      );
    }
    remaining = credit.remaining;
  }

  const ctx = parsed.data.context as SimContext;

  // Try the user's BYOK / workspace provider for theme + conversational edits.
  // Anything structural, or any failure, falls back to the deterministic
  // simulator (clearly flagged simulated) so the editor never hard-fails.
  const { provider } = await resolveActiveProvider(userId);
  if (provider) {
    try {
      const selected = ctx.selectedNode
        ? `${ctx.selectedNode.type} ("${ctx.selectedNode.name}")`
        : "none";
      const prompt =
        `Instruction: ${parsed.data.command}\n` +
        `Selected element: ${selected}\n` +
        `Current theme: ${JSON.stringify(ctx.theme ?? {})}`;
      const text = await provider.complete(prompt, { system: SYSTEM_PROMPT });
      const candidate = extractJson(text);
      const valid = EditPatchSchema.safeParse(candidate);
      if (valid.success) {
        return NextResponse.json({
          patch: valid.data as AiPatch,
          remaining,
          simulated: false,
        });
      }
    } catch {
      // fall through to simulation
    }
  }

  const patch = simulate(parsed.data.command, ctx);
  return NextResponse.json({ patch, remaining, simulated: true });
}
