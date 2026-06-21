/**
 * Stripe is "configured" once the secret key is present. Until then, the billing
 * routes return 503 and the UI shows "billing not connected yet".
 *
 * TODO(billing): when STRIPE_SECRET_KEY lands:
 *  1. `npm i stripe`
 *  2. Create products + prices from lib/billing/plans.ts (one-time setup script).
 *  3. Implement /api/billing/checkout (Checkout Session), /api/billing/portal
 *     (Customer Portal), and /api/webhooks/stripe (sync subscription → user_billing.plan).
 *  Keys stay server-side; only import this from route handlers.
 */
export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
