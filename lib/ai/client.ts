import type { AppType, ProjectPlan } from "@/lib/types";
import type { AiPatch } from "@/lib/store/editor-store";
import { simulate, type SimContext } from "@/lib/ai/simulate";
import { generatePlan } from "@/lib/ai/plan";

export class OutOfCreditsError extends Error {
  plan: string;
  limit: number;
  remaining: number;
  constructor(info: { plan: string; limit: number; remaining: number }) {
    super("out_of_credits");
    this.name = "OutOfCreditsError";
    this.plan = info.plan;
    this.limit = info.limit;
    this.remaining = info.remaining;
  }
}

function notifyUsage() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("origyn:usage"));
  }
}

/** A result plus whether it came from the deterministic local fallback
 *  (`simulated: true`) rather than a real AI provider (`simulated: false`).
 *  Callers surface this so users are never misled about preview vs. real AI.
 *  The local fallback path (no provider key, bad/invalid response, or a
 *  network failure that triggers offline generation) is always `simulated`. */
export interface PlanResult {
  plan: ProjectPlan;
  simulated: boolean;
}

export interface EditResult {
  patch: AiPatch;
  simulated: boolean;
}

/** Ask the server to enhance an idea; fall back to local generation offline.
 *  Returns the plan plus a `simulated` flag (see {@link PlanResult}).
 *  Throws OutOfCreditsError when the user has hit their plan limit. */
export async function requestPlanResult(
  idea: string,
  appType?: AppType
): Promise<PlanResult> {
  try {
    const res = await fetch("/api/ai/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idea, appType }),
    });
    if (res.status === 402) throw new OutOfCreditsError(await res.json());
    if (res.ok) {
      const data = await res.json();
      notifyUsage();
      if (data?.plan) {
        return { plan: data.plan as ProjectPlan, simulated: data.simulated === true };
      }
    }
  } catch (e) {
    if (e instanceof OutOfCreditsError) throw e;
    // network/other — fall through to local generation
  }
  // Local fallback: the network call failed or returned nothing usable, so
  // this output is deterministic, not real AI.
  return { plan: generatePlan(idea, appType), simulated: true };
}

/** Ask the server to interpret an edit; fall back to local simulation offline.
 *  Returns the patch plus a `simulated` flag (see {@link EditResult}).
 *  Throws OutOfCreditsError when the user has hit their plan limit. */
export async function requestEditResult(
  command: string,
  ctx: SimContext
): Promise<EditResult> {
  try {
    const res = await fetch("/api/ai/edit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ command, context: ctx }),
    });
    if (res.status === 402) throw new OutOfCreditsError(await res.json());
    if (res.ok) {
      const data = await res.json();
      notifyUsage();
      if (data?.patch) {
        return { patch: data.patch as AiPatch, simulated: data.simulated === true };
      }
    }
  } catch (e) {
    if (e instanceof OutOfCreditsError) throw e;
    // network/other — fall through to local simulation
  }
  // Local fallback: the network call failed or returned nothing usable, so
  // this output is deterministic, not real AI.
  return { patch: simulate(command, ctx), simulated: true };
}

/** Backward-compatible wrapper returning just the plan. Prefer
 *  {@link requestPlanResult} when you need the `simulated` flag. */
export async function requestPlan(
  idea: string,
  appType?: AppType
): Promise<ProjectPlan> {
  return (await requestPlanResult(idea, appType)).plan;
}

/** Backward-compatible wrapper returning just the patch. Prefer
 *  {@link requestEditResult} when you need the `simulated` flag. */
export async function requestEdit(
  command: string,
  ctx: SimContext
): Promise<AiPatch> {
  return (await requestEditResult(command, ctx)).patch;
}
