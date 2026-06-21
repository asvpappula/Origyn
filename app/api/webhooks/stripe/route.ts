import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { isStripeConfigured } from "@/lib/billing/stripe";
import { getStripe } from "@/lib/billing/stripe-server";
import { syncCustomer } from "@/lib/billing/sync";

export const runtime = "nodejs";

const RELEVANT = new Set([
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
]);

export async function POST(req: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "billing_not_configured" }, { status: 503 });
  }
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    // Can't trust the payload without a verification secret. Set
    // STRIPE_WEBHOOK_SECRET (Stripe CLI / dashboard) to enable webhooks.
    // (Local dev reflects upgrades via /api/billing/sync instead.)
    return NextResponse.json({ error: "webhook_secret_missing" }, { status: 503 });
  }

  const sig = req.headers.get("stripe-signature");
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig ?? "", secret);
  } catch {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  if (RELEVANT.has(event.type)) {
    const obj = event.data.object as { customer?: string };
    if (obj.customer) await syncCustomer(obj.customer);
  }

  return NextResponse.json({ received: true });
}
