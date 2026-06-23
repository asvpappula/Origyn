"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  RefreshCw,
  Loader2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Check,
  AlertTriangle,
  X,
  ChevronDown,
} from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScoreRing } from "@/components/visual/score-ring";
import { PassportSection } from "@/components/passport/passport-section";
import {
  buildPassport,
  type PassportReport,
  type IntegrationsResponse,
  type BillingResponse,
} from "@/lib/passport/checks";
import { useProjectsStore } from "@/lib/store/projects-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

type FetchState = "idle" | "loading" | "ready" | "error";

/* ── Summary stat pill ────────────────────────────────────────────────────── */

function SummaryStat({
  icon: Icon,
  count,
  label,
  tone,
}: {
  icon: typeof Check;
  count: number;
  label: string;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card/60 px-3.5 py-2.5">
      <span className={cn("grid size-7 place-items-center rounded-lg", tone)}>
        <Icon className="size-4" strokeWidth={2} />
      </span>
      <div className="leading-tight">
        <p className="font-mono text-base font-semibold tabular-nums text-foreground">
          {count}
        </p>
        <p className="text-[11px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

/* ── Project picker (only shown when >1 project) ──────────────────────────── */

function ProjectPicker({
  projects,
  activeId,
  onSelect,
}: {
  projects: Project[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  if (projects.length <= 1) return null;
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Choose project</span>
      <select
        value={activeId}
        onChange={(e) => onSelect(e.target.value)}
        className="h-9 appearance-none rounded-lg border border-border bg-card/60 pl-3 pr-8 text-sm font-medium text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" />
    </label>
  );
}

/* ── Hero: score ring + verdict + summary ─────────────────────────────────── */

function PassportHero({
  report,
  onRerun,
  running,
}: {
  report: PassportReport;
  onRerun: () => void;
  running: boolean;
}) {
  const verdictTone =
    report.verdict === "Launch-ready"
      ? "origin"
      : report.verdict === "Almost there"
        ? "warning"
        : "danger";

  return (
    <div className="border-glow relative overflow-hidden rounded-2xl">
      <div className="relative rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <div className="bg-grid mask-radial pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="justify-self-center sm:justify-self-start">
            <ScoreRing value={report.score} size={132} stroke={11} label="Launch" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={verdictTone as "origin" | "warning" | "danger"}>
                {report.verdict}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {report.projectName}
              </span>
            </div>
            <h2 className="mt-2 font-serif text-2xl leading-tight tracking-tight text-foreground sm:text-3xl">
              {report.verdict === "Launch-ready"
                ? "This project is ready to ship."
                : report.verdict === "Almost there"
                  ? "Close — a few things to tighten up."
                  : "Not ready to launch yet."}
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Every check below reads a real signal — your connected services,
              billing, and project state. Green only when it&apos;s genuinely true.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <SummaryStat
                icon={Check}
                count={report.counts.pass}
                label="passing"
                tone="bg-origin/10 text-origin"
              />
              <SummaryStat
                icon={AlertTriangle}
                count={report.counts.warning}
                label="to review"
                tone="bg-warning/12 text-warning"
              />
              <SummaryStat
                icon={X}
                count={report.counts.fail}
                label="blocking"
                tone="bg-danger/12 text-danger"
              />
            </div>
          </div>
        </div>

        <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            Generated{" "}
            {new Date(report.generatedAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          <Button variant="outline" size="sm" onClick={onRerun} disabled={running}>
            {running ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw className="size-3.5" />
            )}
            Re-run checks
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ── Loading skeleton (matches the real layout) ───────────────────────────── */

function PassportSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>
      <Skeleton className="h-[15rem] w-full rounded-2xl" />
      <div className="space-y-2.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[4.5rem] w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

/* ── Empty state (no project) ─────────────────────────────────────────────── */

function PassportEmpty() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-dashed border-border bg-card/40 px-6 py-20 text-center">
      <div className="bg-grid mask-radial absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-md">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl border border-origin/30 bg-origin/10 text-origin">
          <ShieldCheck className="size-6" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">
          No project to inspect yet
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          The Launch Passport proves whether a project can ship — auth, database,
          billing, email, security, and more. Create a project to get your first
          report.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/new">
            <Sparkles className="size-4" />
            Start a project
          </Link>
        </Button>
      </div>
    </div>
  );
}

/* ── Main ─────────────────────────────────────────────────────────────────── */

export function LaunchPassportClient() {
  const hydrated = useHydrated();
  const dataReady = useAuthStore((s) => s.dataReady);
  const projects = useProjectsStore((s) => s.projects);
  const seedIfEmpty = useProjectsStore((s) => s.seedIfEmpty);

  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [report, setReport] = React.useState<PassportReport | null>(null);
  const [state, setState] = React.useState<FetchState>("idle");
  const [running, setRunning] = React.useState(false);

  // Mirror dashboard behavior: only seed demo projects in local/mock mode.
  React.useEffect(() => {
    if (dataReady && !isSupabaseConfigured()) seedIfEmpty();
  }, [dataReady, seedIfEmpty]);

  // Most-recent project by default; respect an explicit selection.
  const sorted = React.useMemo(
    () =>
      [...projects].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    [projects]
  );
  const activeProject =
    sorted.find((p) => p.id === activeId) ?? sorted[0] ?? null;

  const run = React.useCallback(
    async (project: Project, isRerun = false) => {
      if (isRerun) setRunning(true);
      else setState("loading");
      try {
        const [ir, br] = await Promise.all([
          fetch("/api/integrations", { cache: "no-store" }),
          fetch("/api/billing/usage", { cache: "no-store" }),
        ]);

        // Integrations is required signal — a hard failure is a real error.
        if (!ir.ok && ir.status !== 401) throw new Error("integrations");
        const integrations: IntegrationsResponse | null = ir.ok
          ? await ir.json()
          : null;

        // Billing failing is NOT fatal — it becomes a "not configured" warning.
        let billing: BillingResponse | null = null;
        if (br.ok) billing = await br.json();
        else billing = { error: `status_${br.status}` };

        setReport(buildPassport({ project, integrations, billing }));
        setState("ready");
      } catch {
        setState("error");
      } finally {
        setRunning(false);
      }
    },
    []
  );

  // Initial / project-switch load.
  React.useEffect(() => {
    if (!hydrated || !dataReady) return;
    if (!activeProject) {
      setState("ready"); // nothing to load → render empty state
      setReport(null);
      return;
    }
    run(activeProject);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, dataReady, activeProject?.id]);

  /* ── Render ─────────────────────────────────────────────────────────────── */

  const booting = !hydrated || !dataReady || state === "idle";

  return (
    <div className="container max-w-4xl py-8 md:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1.5 flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg border border-origin/30 bg-origin/10 text-origin">
              <ShieldCheck className="size-4" strokeWidth={2} />
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Launch Passport
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Production readiness
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
            An honest, evidence-backed report proving whether your project can
            ship. No fabricated passes — checks read your real connectors,
            billing, and security signals.
          </p>
        </div>
        {activeProject && state === "ready" && report && (
          <ProjectPicker
            projects={sorted}
            activeId={activeProject.id}
            onSelect={(id) => {
              setActiveId(id);
              setState("idle");
            }}
          />
        )}
      </header>

      {booting || (state === "loading" && !report) ? (
        <PassportSkeleton />
      ) : state === "error" ? (
        <div className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Couldn&apos;t generate the passport</AlertTitle>
            <AlertDescription>
              We couldn&apos;t read your integration status. Check your connection
              and try again.
            </AlertDescription>
          </Alert>
          <Button
            variant="outline"
            onClick={() => activeProject && run(activeProject)}
          >
            <RefreshCw className="size-4" />
            Retry
          </Button>
        </div>
      ) : !activeProject || !report ? (
        <PassportEmpty />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <motion.div variants={fadeInUp}>
            <PassportHero
              report={report}
              running={running}
              onRerun={() => activeProject && run(activeProject, true)}
            />
          </motion.div>

          {!report.signals.integrationsConfigured && (
            <motion.div variants={fadeInUp}>
              <Alert variant="warning">
                <AlertCircle className="size-4" />
                <AlertTitle>Sign in for a complete report</AlertTitle>
                <AlertDescription>
                  Some checks need your workspace session to read real connector
                  status. They&apos;re marked &ldquo;needs verification&rdquo;
                  until you&apos;re signed in.
                </AlertDescription>
              </Alert>
            </motion.div>
          )}

          <motion.div variants={fadeInUp}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Checks by category
              </h3>
              <Link
                href="/integrations"
                className="group inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Manage connectors
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <Accordion
              type="multiple"
              defaultValue={report.categories
                .filter((c) =>
                  c.checks.some(
                    (k) => k.status === "fail" || k.status === "warning"
                  )
                )
                .map((c) => c.id)}
              className="space-y-2.5"
            >
              {report.categories.map((category) => (
                <PassportSection key={category.id} category={category} />
              ))}
            </Accordion>
          </motion.div>

          <motion.p
            variants={fadeInUp}
            className="flex items-center justify-center gap-2 pt-1 text-xs text-muted-foreground"
          >
            <ShieldCheck className="size-3.5 text-origin/70" />
            Secrets are never read by the browser. Server-only signals you
            can&apos;t verify here are marked honestly, not assumed safe.
          </motion.p>
        </motion.div>
      )}
    </div>
  );
}
