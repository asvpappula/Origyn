"use client";

import Link from "next/link";
import {
  Check,
  AlertTriangle,
  X,
  Lightbulb,
  Layers,
  Boxes,
  Plug,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScoreRing } from "@/components/visual/score-ring";
import { ConnectorDots } from "@/components/dashboard/connector-dots";
import { computeReadiness } from "@/lib/editor/readiness";
import { appTypeById } from "@/lib/data/app-types";
import { stylePackById } from "@/lib/data/style-packs";
import { connectorByType } from "@/lib/data/connectors";
import { cn, timeAgo } from "@/lib/utils";
import type { Project, ReadinessCheck } from "@/lib/types";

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
      <p className="mt-1 pl-7 text-xs leading-relaxed text-muted-foreground">
        {c.note}
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/40 p-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

export function ProjectTabOverview({ project }: { project: Project }) {
  const report = computeReadiness(project);
  const appType = appTypeById(project.appType);
  const style = stylePackById(project.stylePackId);

  const blockers = report.checks.filter((c) => c.status === "fail");
  const warns = report.checks.filter((c) => c.status === "warn");
  const passes = report.checks.filter((c) => c.status === "pass");
  const verdict =
    report.score >= 80
      ? "Production-ready"
      : report.score >= 55
        ? "Almost there"
        : "Needs work";

  const connectors = project.connectors ?? [];
  const liveConnectors = connectors.filter(
    (c) => c.status === "connected" || c.status === "verified"
  );

  // Surface the highest-signal checks first: blockers, then warnings, then a
  // couple of passes for confidence. Honest — these come straight from
  // computeReadiness on the real project object.
  const highlighted = [...blockers, ...warns, ...passes].slice(0, 6);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      {/* Left column */}
      <div className="space-y-5">
        {/* Idea / summary */}
        <Card className="p-5">
          <div className="mb-2 flex items-center gap-2">
            <Lightbulb className="size-4 text-origin" />
            <h2 className="text-sm font-semibold text-foreground">The idea</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {project.idea || "No idea description yet."}
          </p>
          {project.plan?.improvedIdea &&
            project.plan.improvedIdea !== project.idea && (
              <>
                <Separator className="my-4" />
                <p className="mb-1 text-[11px] uppercase tracking-wide text-muted-foreground">
                  Refined direction
                </p>
                <p className="text-sm leading-relaxed text-foreground">
                  {project.plan.improvedIdea}
                </p>
              </>
            )}
        </Card>

        {/* Quick stats from the project object */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label="App type" value={appType?.label ?? "Not set"} />
          <Stat label="Style pack" value={style?.label ?? "Not set"} />
          <Stat
            label="Connectors live"
            value={`${liveConnectors.length} of ${connectors.length || 0}`}
          />
          <Stat label="Last updated" value={timeAgo(project.updatedAt)} />
        </div>

        {/* Readiness breakdown — reuses computeReadiness */}
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold text-foreground">
                Readiness breakdown
              </h2>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/launch-passport">
                Full report
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
          <div className="space-y-2">
            {highlighted.map((c) => (
              <CheckRow key={c.id} c={c} />
            ))}
          </div>
        </Card>
      </div>

      {/* Right column */}
      <div className="space-y-5">
        {/* Readiness score */}
        <Card className="flex flex-col items-center p-5 text-center">
          <ScoreRing value={report.score} size={120} stroke={10} label="Ready" />
          <p className="mt-3 text-sm font-semibold text-foreground">{verdict}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {passes.length} passed · {warns.length} to review · {blockers.length}{" "}
            blockers
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            <Badge variant="success">{passes.length} pass</Badge>
            <Badge variant="warning">{warns.length} warn</Badge>
            {blockers.length > 0 && (
              <Badge variant="danger">{blockers.length} block</Badge>
            )}
          </div>
        </Card>

        {/* Connectors at a glance */}
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Plug className="size-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">Connectors</h2>
          </div>
          {connectors.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No connectors configured yet.
            </p>
          ) : (
            <div className="space-y-2">
              {connectors.map((c) => {
                const meta = connectorByType(c.type);
                const Icon = meta?.icon ?? Boxes;
                const live =
                  c.status === "connected" || c.status === "verified";
                return (
                  <div key={c.type} className="flex items-center gap-2 text-sm">
                    <Icon className="size-3.5 text-muted-foreground" />
                    <span className="text-foreground">
                      {meta?.label ?? c.label}
                    </span>
                    <span
                      className={cn(
                        "ml-auto text-xs capitalize",
                        live ? "text-origin" : "text-muted-foreground"
                      )}
                    >
                      {c.status.replace(/_/g, " ")}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <Separator className="my-4" />
          <div className="flex items-center justify-between">
            <ConnectorDots connectors={project.connectors} />
            <Button asChild variant="outline" size="sm">
              <Link href="/connectors">Manage</Link>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
