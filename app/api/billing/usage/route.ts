import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getCreditState } from "@/lib/billing/entitlements";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      plan: "free",
      limit: 9999,
      used: 0,
      remaining: 9999,
      configured: false,
    });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const state = await getCreditState(user.id);
  return NextResponse.json({ ...state, configured: true });
}
