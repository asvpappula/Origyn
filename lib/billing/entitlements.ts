import { getPlan, type PlanId } from "@/lib/billing/plans";
import { creditCost, type CreditAction } from "@/lib/billing/credits";
import { createAdminClient } from "@/lib/supabase/admin";

// SERVER ONLY. Uses the service role, so credits can't be reset from the client.

const PERIOD_MS = 30 * 24 * 60 * 60 * 1000;

interface BillingRow {
  user_id: string;
  plan: string;
  status: string;
  credits_used: number;
  period_start: string;
}

export interface CreditState {
  plan: PlanId;
  limit: number;
  used: number;
  remaining: number;
}

async function ensureRow(userId: string): Promise<BillingRow> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_billing")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  let row = data as BillingRow | null;

  if (!row) {
    const { data: created } = await admin
      .from("user_billing")
      .insert({ user_id: userId })
      .select("*")
      .single();
    row = created as BillingRow;
  }

  // Monthly reset.
  if (row && Date.now() - new Date(row.period_start).getTime() > PERIOD_MS) {
    const { data: reset } = await admin
      .from("user_billing")
      .update({ credits_used: 0, period_start: new Date().toISOString() })
      .eq("user_id", userId)
      .select("*")
      .single();
    row = reset as BillingRow;
  }

  return row;
}

function toState(row: BillingRow): CreditState {
  const plan = (row.plan ?? "free") as PlanId;
  const limit = getPlan(plan).limits.creditsPerMonth;
  const used = row.credits_used ?? 0;
  return { plan, limit, used, remaining: Math.max(0, limit - used) };
}

export async function getCreditState(userId: string): Promise<CreditState> {
  return toState(await ensureRow(userId));
}

export async function consumeCredits(
  userId: string,
  action: CreditAction
): Promise<{ ok: boolean } & CreditState> {
  const row = await ensureRow(userId);
  const state = toState(row);
  const cost = creditCost(action);

  if (state.used + cost > state.limit) {
    return { ok: false, ...state };
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("user_billing")
    .update({
      credits_used: state.used + cost,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .select("*")
    .single();

  const used = (data as BillingRow).credits_used;
  return {
    ok: true,
    plan: state.plan,
    limit: state.limit,
    used,
    remaining: Math.max(0, state.limit - used),
  };
}
