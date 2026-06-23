import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { retestAiProvider } from "@/lib/integrations/ai-providers";

export const runtime = "nodejs";

// Lightweight per-user rate limit on outbound test calls.
const hits = new Map<string, number[]>();
function rateLimited(userId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 12) {
    hits.set(userId, recent);
    return true;
  }
  recent.push(now);
  hits.set(userId, recent);
  return false;
}

export async function POST(req: Request) {
  if (!isSupabaseConfigured())
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (rateLimited(user.id))
    return NextResponse.json(
      { ok: false, error: "Too many tests — wait a minute and try again." },
      { status: 429 }
    );
  const body = await req.json().catch(() => ({}));
  if (typeof body?.provider !== "string")
    return NextResponse.json({ error: "Missing provider." }, { status: 400 });
  const res = await retestAiProvider(user.id, body.provider);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
