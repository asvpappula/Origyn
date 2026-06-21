import type Stripe from "stripe";
import { getStripe, planFromPrice } from "@/lib/billing/stripe-server";
import { createAdminClient } from "@/lib/supabase/admin";

// SERVER ONLY. Reconciles a customer's Stripe subscription into user_billing.

export async function syncCustomer(
  customerId: string,
  knownUserId?: string
): Promise<{ plan: string; status: string } | null> {
  const stripe = getStripe();

  let userId = knownUserId;
  if (!userId) {
    const customer = await stripe.customers.retrieve(customerId);
    if (!customer.deleted) {
      userId = (customer.metadata?.userId as string) || undefined;
    }
  }
  if (!userId) return null;

  const subs = await stripe.subscriptions.list({
    customer: customerId,
    status: "all",
    limit: 1,
    expand: ["data.items.data.price"],
  });
  const sub =
    subs.data.find((s) => ["active", "trialing", "past_due"].includes(s.status)) ??
    subs.data[0];

  const admin = createAdminClient();

  if (!sub) {
    await admin
      .from("user_billing")
      .update({
        plan: "free",
        status: "active",
        stripe_subscription_id: null,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);
    return { plan: "free", status: "active" };
  }

  const price = sub.items.data[0]?.price as Stripe.Price | undefined;
  const mapped = planFromPrice(price) ?? "free";
  const active = ["active", "trialing"].includes(sub.status);
  const plan = active ? mapped : "free";

  await admin
    .from("user_billing")
    .update({
      plan,
      status: sub.status,
      stripe_customer_id: customerId,
      stripe_subscription_id: sub.id,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  return { plan, status: sub.status };
}

export async function syncCustomerByUserId(
  userId: string
): Promise<{ plan: string; status: string } | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_billing")
    .select("stripe_customer_id")
    .eq("user_id", userId)
    .maybeSingle();
  const customerId = data?.stripe_customer_id as string | undefined;
  if (!customerId) return null;
  return syncCustomer(customerId, userId);
}
