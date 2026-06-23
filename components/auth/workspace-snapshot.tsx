import { ShieldCheck } from "lucide-react";
import { BezelCard } from "@/components/landing/fx/bezel-card";
import { cn } from "@/lib/utils";

type Tone = "success" | "warning" | "muted";

const projects: { name: string; meta: string; status: string; tone: Tone }[] = [
  { name: "Brewline", meta: "Landing · 8 pages", status: "Deployed", tone: "success" },
  { name: "Lumen CRM", meta: "Dashboard · 14 pages", status: "Building", tone: "warning" },
  { name: "Atlas Docs", meta: "Docs · 5 pages", status: "Draft", tone: "muted" },
];

const tonePill: Record<Tone, string> = {
  success: "bg-success/12 text-success",
  warning: "bg-warning/12 text-warning",
  muted: "bg-white/[0.06] text-muted-foreground",
};

const toneDot: Record<Tone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  muted: "bg-muted-foreground/50",
};

/** Login support module: a compact workspace snapshot. Returning founders see
 *  their projects waiting for them. List-row shape with status pills — kept
 *  quiet so it supports the form rather than competing with it. */
export function WorkspaceSnapshot() {
  return (
    <div>
      <h2 className="text-balance text-[2rem] font-semibold leading-[1.1] tracking-tight text-foreground xl:text-[2.35rem]">
        Pick up where you{" "}
        <span className="font-serif italic text-gradient-origin">left off</span>
      </h2>
      <p className="mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground">
        Your projects, connectors, and deploys are right where you left them.
      </p>

      <BezelCard className="mt-8" innerClassName="p-4">
        <div className="flex items-center justify-between px-2 pb-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Recent projects
          </p>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-success">
            <span className="size-1.5 rounded-full bg-success" />
            Synced
          </span>
        </div>
        <ul className="space-y-0.5">
          {projects.map((p) => (
            <li
              key={p.name}
              className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/[0.03]"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.03] font-mono text-xs font-medium text-origin">
                {p.name.charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {p.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{p.meta}</p>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
                  tonePill[p.tone]
                )}
              >
                <span className={cn("size-1.5 rounded-full", toneDot[p.tone])} />
                {p.status}
              </span>
            </li>
          ))}
        </ul>
      </BezelCard>

      <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-origin/70" strokeWidth={1.5} />
        End-to-end encrypted · Row-level security on every project.
      </p>
    </div>
  );
}
