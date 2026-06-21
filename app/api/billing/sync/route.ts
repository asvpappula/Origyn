import { NextResponse } from "next/server";
import { isStripeConfigured } from "@/lib/billing/stripe";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { syncCustomerByUserId } from "@/lib/billing/sync";

export const runtime = "nodejs";

/** Pulls the latest subscription state from Stripe into user_billing.
 *  Called when the user returns from Checkout, so upgrades reflect immediately
 *  even without a webhook (handy for local dev). */
export async function POST() {
  if (!isStripeConfigured() || !isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "not_configured" });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const result = await syncCustomerByUserId(user.id);
  return NextResponse.json({ ok: true, ...result });
}
