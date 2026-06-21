// Creates Origyn's Stripe products + prices (idempotent).
// Amounts mirror lib/billing/plans.ts (annual = annualMonthly x 12).
// Run: node --env-file=.env.local scripts/stripe-setup.mjs
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PLANS = [
  { id: "pro", name: "Origyn Pro", monthly: 2500, annual: 24000 },
  { id: "studio", name: "Origyn Studio", monthly: 6900, annual: 68400 },
  { id: "team", name: "Origyn Team (per seat)", monthly: 3900, annual: 38400 },
];

for (const p of PLANS) {
  let product;
  try {
    product = await stripe.products.create({
      id: `origyn_${p.id}`,
      name: p.name,
      metadata: { origyn_plan: p.id },
    });
    console.log("created product", product.id);
  } catch (e) {
    if (e.code === "resource_already_exists") {
      product = await stripe.products.retrieve(`origyn_${p.id}`);
      console.log("product exists", product.id);
    } else {
      throw e;
    }
  }

  for (const [interval, amount, recur] of [
    ["monthly", p.monthly, "month"],
    ["annual", p.annual, "year"],
  ]) {
    const lookup_key = `${p.id}_${interval}`;
    const existing = await stripe.prices.list({ lookup_keys: [lookup_key], active: true, limit: 1 });
    if (existing.data[0]) {
      console.log("price exists", lookup_key, existing.data[0].id);
      continue;
    }
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: amount,
      currency: "usd",
      recurring: { interval: recur },
      lookup_key,
      metadata: { origyn_plan: p.id, origyn_interval: interval },
    });
    console.log("created price", lookup_key, price.id);
  }
}

console.log("Stripe products + prices ready.");
