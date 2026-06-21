import { NextResponse } from "next/server";
import { z } from "zod";
import { isStripeConfigured } from "@/lib/billing/stripe";
import { getStripe, getPriceId, type Interval } from "@/lib/billing/stripe-server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPlan, type PlanId } from "@/lib/billing/plans";

export const runtime = "nodejs";

const Body = z.object({
  planId: z.enum(["pro", "studio", "team"]),
  interval: z.enum(["monthly", "annual"]),
});

export async function POST(req: Request) {
  if (!isStripeConfigured() || !isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "billing_not_configured", message: "Billing isn't connected yet." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 422 });
  }
  const { planId, interval } = parsed.data;

  const stripe = getStripe();
  const admin = createAdminClient();

  // Ensure a Stripe customer exists for this user.
  const { data: billing } = await admin
    .from("user_billing")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();
  let customerId = billing?.stripe_customer_id as string | undefined;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email ?? undefined,
      metadata: { userId: user.id },
    });
    customerId = customer.id;
    await admin
      .from("user_billing")
      .upsert(
        { user_id: user.id, stripe_customer_id: customerId, updated_at: new Date().toISOString() },
        { onConflict: "user_id" }
      );
  }

  const priceId = await getPriceId(planId as PlanId, interval as Interval);
  if (!priceId) {
    return NextResponse.json(
      { error: "price_not_found", message: "Run scripts/stripe-setup.mjs to create prices." },
      { status: 500 }
    );
  }

  const origin =
    req.headers.get("origin") ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";
  const plan = getPlan(planId as PlanId);
  const quantity = plan.perSeat ? plan.limits.seatsIncluded : 1;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity }],
    success_url: `${origin}/settings?checkout=success`,
    cancel_url: `${origin}/pricing?checkout=cancelled`,
    allow_promotion_codes: true,
    metadata: { userId: user.id, planId },
    subscription_data:
      planId !== "team" ? { trial_period_days: 7 } : undefined,
  });

  return NextResponse.json({ url: session.url });
}
