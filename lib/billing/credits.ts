/**
 * Credit metering. One credit ≈ one AI action. Costs are deliberately small and
 * legible. Enforced server-side in /api/ai/* once auth + DB land (the client is
 * never trusted with limits).
 */
export type CreditAction =
  | "plan" // enhance an idea
  | "generate" // generate a full app
  | "edit" // a chat/click edit
  | "variations" // generate design variations
  | "readiness" // run a readiness report
  | "polish"; // a polish/brand fix

export const CREDIT_COST: Record<CreditAction, number> = {
  plan: 2,
  generate: 5,
  edit: 1,
  variations: 3,
  readiness: 1,
  polish: 1,
};

export const TOPUPS: { credits: number; price: number }[] = [
  { credits: 100, price: 9 },
  { credits: 500, price: 39 },
];

export function creditCost(action: CreditAction): number {
  return CREDIT_COST[action] ?? 1;
}
