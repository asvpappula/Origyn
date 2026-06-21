"use client";

import * as React from "react";
import {
  Github,
  Triangle,
  Download,
  Check,
  Loader2,
  ExternalLink,
  Circle,
  Rocket,
} from "lucide-react";
import { toast } from "sonner";
import { useActiveDoc } from "@/lib/store/editor-selectors";
import { useProjectsStore } from "@/lib/store/projects-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const DEFAULT_CHECKLIST = [
  { label: "Connect a custom domain", done: false },
  { label: "Verify a test payment", done: false },
  { label: "Enable database backups", done: false },
  { label: "Add a privacy policy", done: false },
];

const ENV_VARS = [
  { key: "DATABASE_URL", connector: "supabase" as const },
  { key: "STRIPE_SECRET_KEY", connector: "stripe" as const },
  { key: "RESEND_API_KEY", connector: "resend" as const },
  { key: "NEXT_PUBLIC_APP_URL", connector: null },
];

export function DeployPanel({ projectId }: { projectId: string }) {
  const doc = useActiveDoc();
  const project = useProjectsStore((s) => s.getProject(projectId));
  const updateProject = useProjectsStore((s) => s.updateProject);

  const [github, setGithub] = React.useState<"idle" | "syncing" | "synced">("idle");
  const [deploy, setDeploy] = React.useState<"idle" | "building" | "live">(
    project?.status === "deployed" ? "live" : "idle"
  );
  const [url, setUrl] = React.useState<string | null>(
    project?.status === "deployed" ? `https://${project.slug}.vercel.app` : null
  );
  const [checklist, setChecklist] = React.useState(
    () => (project?.plan?.launchChecklist ?? DEFAULT_CHECKLIST).map((c) => ({ ...c }))
  );

  const connected = (t: string) =>
    project?.connectors?.some((c) => c.type === t && c.status !== "not_connected");

  const exportCode = () => {
    const blob = new Blob([JSON.stringify({ project, doc }, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${project?.slug ?? "origyn-project"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success("Project exported");
  };

  const syncGithub = () => {
    setGithub("syncing");
    setTimeout(() => {
      setGithub("synced");
      toast.success("Pushed to GitHub");
    }, 900);
  };

  const runDeploy = () => {
    setDeploy("building");
    setTimeout(() => {
      const u = `https://${project?.slug ?? "app"}.vercel.app`;
      setDeploy("live");
      setUrl(u);
      updateProject(projectId, { status: "deployed" });
      toast.success("Deployed to Vercel");
    }, 1500);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <span className="text-sm font-medium">Deploy & export</span>
      </div>
      <div className="flex-1 space-y-4 overflow-auto p-4">
        {/* GitHub */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg border border-border bg-background">
              <Github className="size-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">GitHub</p>
              <p className="text-xs text-muted-foreground">Push real code to your repo.</p>
            </div>
            {github === "synced" ? (
              <Badge variant="success">
                <Check className="size-3" /> Synced
              </Badge>
            ) : (
              <Button size="sm" variant="outline" onClick={syncGithub} disabled={github === "syncing"}>
                {github === "syncing" ? <Loader2 className="size-3.5 animate-spin" /> : null}
                {github === "syncing" ? "Syncing" : "Sync"}
              </Button>
            )}
          </div>
        </div>

        {/* Vercel */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg border border-border bg-background">
              <Triangle className="size-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Vercel</p>
              <p className="text-xs text-muted-foreground">Deploy to your account.</p>
            </div>
            {deploy === "live" ? (
              <Badge variant="success">
                <Check className="size-3" /> Live
              </Badge>
            ) : (
              <Button size="sm" onClick={runDeploy} disabled={deploy === "building"}>
                {deploy === "building" ? <Loader2 className="size-3.5 animate-spin" /> : <Rocket className="size-3.5" />}
                {deploy === "building" ? "Building" : "Deploy"}
              </Button>
            )}
          </div>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center gap-1.5 text-xs text-origin hover:underline"
            >
              <ExternalLink className="size-3" />
              {url}
            </a>
          )}
        </div>

        {/* Env checklist */}
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="mb-2 text-sm font-medium text-foreground">Environment variables</p>
          <div className="space-y-2">
            {ENV_VARS.map((e) => {
              const ok = e.connector ? connected(e.connector) : true;
              return (
                <div key={e.key} className="flex items-center gap-2 text-xs">
                  {ok ? (
                    <Check className="size-3.5 text-success" />
                  ) : (
                    <Circle className="size-3.5 text-muted-foreground" />
                  )}
                  <span className="font-mono text-foreground">{e.key}</span>
                  <span className="ml-auto text-muted-foreground">{ok ? "set" : "missing"}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Export */}
        <Button variant="outline" className="w-full" onClick={exportCode}>
          <Download className="size-4" /> Export project
        </Button>

        {/* Launch checklist */}
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="mb-2 text-sm font-medium text-foreground">Launch checklist</p>
          <div className="space-y-1">
            {checklist.map((c, i) => (
              <button
                key={c.label}
                onClick={() =>
                  setChecklist((s) => s.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))
                }
                className="flex w-full items-center gap-2 rounded-md p-1.5 text-left text-sm transition-colors hover:bg-accent"
              >
                <span
                  className={cn(
                    "grid size-4 shrink-0 place-items-center rounded border",
                    c.done ? "border-origin bg-origin text-origin-foreground" : "border-border"
                  )}
                >
                  {c.done && <Check className="size-2.5" />}
                </span>
                <span className={cn(c.done ? "text-muted-foreground line-through" : "text-foreground")}>
                  {c.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
