import Stripe from "stripe";
import type { PlanId } from "@/lib/billing/plans";

// SERVER ONLY. Never import from a client component.

let _stripe: Stripe | null = null;
export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  return _stripe;
}

export type Interval = "monthly" | "annual";

export function lookupKey(plan: PlanId, interval: Interval): string {
  return `${plan}_${interval}`;
}

const priceCache = new Map<string, string>();

/** Resolve a Stripe price id by lookup_key (created by scripts/stripe-setup.mjs). */
export async function getPriceId(
  plan: PlanId,
  interval: Interval
): Promise<string | null> {
  const key = lookupKey(plan, interval);
  if (priceCache.has(key)) return priceCache.get(key)!;
  const res = await getStripe().prices.list({
    lookup_keys: [key],
    active: true,
    limit: 1,
  });
  const id = res.data[0]?.id ?? null;
  if (id) priceCache.set(key, id);
  return id;
}

/** Map a Stripe price back to an Origyn plan id. */
export function planFromPrice(price?: Stripe.Price | null): PlanId | null {
  if (!price) return null;
  const fromMeta = price.metadata?.origyn_plan as PlanId | undefined;
  const fromKey = price.lookup_key?.split("_")[0] as PlanId | undefined;
  return fromMeta ?? fromKey ?? null;
}
