"use client";

import * as React from "react";
import { RefreshCw, Check, AlertTriangle, X, Loader2 } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { useActiveDoc } from "@/lib/store/editor-selectors";
import { useProjectsStore } from "@/lib/store/projects-store";
import { computeReadiness } from "@/lib/editor/readiness";
import { ScoreRing } from "@/components/visual/score-ring";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ReadinessCheck } from "@/lib/types";

function CheckRow({ c }: { c: ReadinessCheck }) {
  const icon =
    c.status === "pass" ? (
      <Check className="size-3.5 text-success" />
    ) : c.status === "warn" ? (
      <AlertTriangle className="size-3.5 text-warning" />
    ) : (
      <X className="size-3.5 text-danger" />
    );
  const border =
    c.status === "pass"
      ? "border-success/25"
      : c.status === "warn"
        ? "border-warning/25"
        : "border-danger/30";
  return (
    <div className={cn("rounded-lg border bg-card p-3", border)}>
      <div className="flex items-center gap-2">
        <span className="grid size-5 place-items-center">{icon}</span>
        <span className="text-sm font-medium text-foreground">{c.label}</span>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
          {c.status}
        </span>
      </div>
      <p className="mt-1 pl-7 text-xs leading-relaxed text-muted-foreground">{c.note}</p>
    </div>
  );
}

export function ReadinessPanel({ projectId }: { projectId: string }) {
  const doc = useActiveDoc();
  const setReadiness = useEditorStore((s) => s.setReadiness);
  const project = useProjectsStore((s) => s.getProject(projectId));
  const updateProject = useProjectsStore((s) => s.updateProject);
  const [running, setRunning] = React.useState(false);
  const report = doc?.readiness;

  const run = React.useCallback(() => {
    if (!project) return;
    setRunning(true);
    setTimeout(() => {
      const r = computeReadiness(project);
      setReadiness(r);
      updateProject(projectId, { readinessScore: r.score });
      setRunning(false);
    }, 700);
  }, [project, projectId, setReadiness, updateProject]);

  React.useEffect(() => {
    if (!report && project) run();
  }, [report, project, run]);

  if (!report) {
    return (
      <div className="grid h-full place-items-center text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <Loader2 className="size-4 animate-spin text-origin" /> Computing readiness…
        </span>
      </div>
    );
  }

  const blockers = report.checks.filter((c) => c.status === "fail");
  const warns = report.checks.filter((c) => c.status === "warn");
  const passes = report.checks.filter((c) => c.status === "pass");
  const verdict =
    report.score >= 80 ? "Production-ready" : report.score >= 55 ? "Almost there" : "Needs work";

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border p-3">
        <span className="text-sm font-medium">Production readiness</span>
        <Button variant="outline" size="sm" onClick={run} disabled={running}>
          {running ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
          Re-run
        </Button>
      </div>
      <div className="flex-1 overflow-auto p-4">
        <div className="border-glow relative mb-5 overflow-hidden rounded-xl">
          <div className="flex items-center gap-5 rounded-xl border border-border bg-card p-4">
            <ScoreRing value={report.score} size={100} stroke={9} label="Ready" />
            <div>
              <p className="text-sm font-semibold text-foreground">{verdict}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {passes.length} passed · {warns.length} to review · {blockers.length} blockers
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge variant="success">{passes.length} pass</Badge>
                <Badge variant="warning">{warns.length} warn</Badge>
                {blockers.length > 0 && <Badge variant="danger">{blockers.length} block</Badge>}
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          {[...blockers, ...warns, ...passes].map((c) => (
            <CheckRow key={c.id} c={c} />
          ))}
        </div>
      </div>
    </div>
  );
}
