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

/** Ask the server to enhance an idea; fall back to local generation offline.
 *  Throws OutOfCreditsError when the user has hit their plan limit. */
export async function requestPlan(
  idea: string,
  appType?: AppType
): Promise<ProjectPlan> {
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
      if (data?.plan) return data.plan as ProjectPlan;
    }
  } catch (e) {
    if (e instanceof OutOfCreditsError) throw e;
    // network/other — fall through to local generation
  }
  return generatePlan(idea, appType);
}

/** Ask the server to interpret an edit; fall back to local simulation offline.
 *  Throws OutOfCreditsError when the user has hit their plan limit. */
export async function requestEdit(
  command: string,
  ctx: SimContext
): Promise<AiPatch> {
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
      if (data?.patch) return data.patch as AiPatch;
    }
  } catch (e) {
    if (e instanceof OutOfCreditsError) throw e;
    // network/other — fall through to local simulation
  }
  return simulate(command, ctx);
}
