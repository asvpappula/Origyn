"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  ShieldCheck,
  Plug,
  Database,
  Fingerprint,
  CreditCard,
  Rocket,
  LayoutGrid,
  ArrowRight,
  ExternalLink,
  Settings as SettingsIcon,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ScoreRing } from "@/components/visual/score-ring";
import { ProjectTabOverview } from "@/components/project/project-tab-overview";
import { projectStatusMeta } from "@/lib/data/project-status";
import { appTypeById } from "@/lib/data/app-types";
import { stylePackById } from "@/lib/data/style-packs";
import { connectorByType, connectorStatusMeta } from "@/lib/data/connectors";
import { computeReadiness } from "@/lib/editor/readiness";
import { useProjectsStore } from "@/lib/store/projects-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { cn, timeAgo } from "@/lib/utils";
import type { Project, ConnectorType } from "@/lib/types";

/* ── Loading skeleton ── */

function DetailSkeleton() {
  return (
    <div className="container py-8">
      <Skeleton className="mb-6 h-4 w-32" />
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-6 w-52" />
        </div>
        <Skeleton className="size-24 rounded-full" />
      </div>
      <Skeleton className="mb-4 h-9 w-full max-w-xl rounded-lg" />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

/* ── Not found ── */

function NotFound() {
  return (
    <div className="container py-16">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl border border-border bg-card">
          <LayoutGrid className="size-6 text-muted-foreground" />
        </div>
        <h1 className="text-xl font-semibold text-foreground">
          Project not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This project doesn&apos;t exist or may have been deleted. It might also
          live on another device if you haven&apos;t connected an account.
        </p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">
            <ArrowLeft className="size-4" />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}

/* ── Shared building blocks for tabs ── */

function TabEmpty({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-xl border border-border bg-background">
        <Icon className="size-5 text-muted-foreground" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

function statusTone(status: string) {
  const tone = connectorStatusMeta[status]?.tone ?? "muted";
  return tone === "success"
    ? "success"
    : tone === "origin"
      ? "origin"
      : tone === "info"
        ? "info"
        : tone === "danger"
          ? "danger"
          : "muted";
}

/** A real connector card list filtered to the types relevant for a tab. */
function ConnectorList({
  project,
  types,
  emptyTitle,
  emptyDescription,
}: {
  project: Project;
  types: ConnectorType[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  const relevant = (project.connectors ?? []).filter((c) =>
    types.includes(c.type)
  );

  if (relevant.length === 0) {
    return (
      <TabEmpty
        icon={Plug}
        title={emptyTitle}
        description={emptyDescription}
        action={
          <Button asChild variant="outline">
            <Link href="/connectors">
              <Plug className="size-4" />
              Set up in Connectors
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {relevant.map((c) => {
          const meta = connectorByType(c.type);
          const Icon = meta?.icon ?? Plug;
          const label = connectorStatusMeta[c.status]?.label ?? c.status;
          return (
            <Card key={c.type} className="p-4">
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-lg border border-border bg-background">
                  <Icon className="size-4 text-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {meta?.label ?? c.label}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {meta?.description ?? "Connector"}
                  </p>
                </div>
                <Badge variant={statusTone(c.status)}>{label}</Badge>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="flex justify-end">
        <Button asChild variant="outline" size="sm">
          <Link href="/connectors">
            Manage connectors
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

/* ── Header ── */

function DetailHeader({ project }: { project: Project }) {
  const status = projectStatusMeta[project.status];
  const appType = appTypeById(project.appType);
  const style = stylePackById(project.stylePackId);
  const report = computeReadiness(project);
  const editorHref = `/project/${project.id}/editor`;

  return (
    <div className="mb-6">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="-ml-2 mb-4 text-muted-foreground"
      >
        <Link href="/dashboard">
          <ArrowLeft className="size-4" />
          Dashboard
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h1 className="truncate text-2xl font-semibold text-foreground">
              {project.name}
            </h1>
            <Badge variant={status.variant}>
              <span className={cn("size-1.5 rounded-full", status.dot)} />
              {status.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Updated {timeAgo(project.updatedAt)}
          </p>
          {(appType || style) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {appType && <Badge variant="outline">{appType.label}</Badge>}
              {style && <Badge variant="outline">{style.label}</Badge>}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link href={editorHref}>
                <Pencil className="size-4" />
                Open in Builder
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/launch-passport">
                <ShieldCheck className="size-4" />
                Launch Passport
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/connectors">
                <Plug className="size-4" />
                Connectors
              </Link>
            </Button>
          </div>
        </div>

        <div className="hidden shrink-0 sm:block">
          <ScoreRing value={report.score} size={104} stroke={9} label="Ready" />
        </div>
      </div>
    </div>
  );
}

/* ── Tab definitions ── */

const TABS = [
  { value: "overview", label: "Overview", icon: LayoutGrid },
  { value: "builder", label: "Builder", icon: Pencil },
  { value: "database", label: "Database", icon: Database },
  { value: "auth", label: "Auth", icon: Fingerprint },
  { value: "billing", label: "Billing", icon: CreditCard },
  { value: "connectors", label: "Connectors", icon: Plug },
  { value: "deploy", label: "Deploy", icon: Rocket },
  { value: "passport", label: "Launch Passport", icon: ShieldCheck },
] as const;

/* ── Main client ── */

export function ProjectDetailClient({ projectId }: { projectId: string }) {
  const hydrated = useHydrated();
  const project = useProjectsStore((s) =>
    s.projects.find((p) => p.id === projectId)
  );

  if (!hydrated) return <DetailSkeleton />;
  if (!project) return <NotFound />;

  const editorHref = `/project/${project.id}/editor`;
  const report = computeReadiness(project);
  const verdict =
    report.score >= 80
      ? "Production-ready"
      : report.score >= 55
        ? "Almost there"
        : "Needs work";

  return (
    <div className="container py-8">
      <DetailHeader project={project} />

      <Tabs defaultValue="overview" className="w-full">
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <TabsList className="h-auto flex-nowrap">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                <t.icon className="size-3.5" />
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Overview */}
        <TabsContent value="overview" className="mt-5">
          <ProjectTabOverview project={project} />
        </TabsContent>

        {/* Builder */}
        <TabsContent value="builder" className="mt-5">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-lg">
                <div className="mb-2 flex items-center gap-2">
                  <Pencil className="size-4 text-origin" />
                  <h2 className="text-base font-semibold text-foreground">
                    Visual builder
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The builder is the real workspace — a live canvas where you
                  edit pages, restyle sections, talk to the AI, and track
                  versions. Everything you see in this project was generated and
                  is editable there.
                </p>
                <Button asChild size="lg" className="mt-5">
                  <Link href={editorHref}>
                    <Pencil className="size-4" />
                    Open in Builder
                  </Link>
                </Button>
              </div>
              <div className="hidden md:block">
                <ScoreRing
                  value={report.score}
                  size={112}
                  stroke={9}
                  label="Ready"
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Database */}
        <TabsContent value="database" className="mt-5">
          <ConnectorList
            project={project}
            types={["supabase", "postgres"]}
            emptyTitle="No database connected"
            emptyDescription="Connect Supabase or your own Postgres to give this project a real backend with row-level security."
          />
        </TabsContent>

        {/* Auth */}
        <TabsContent value="auth" className="mt-5">
          <ConnectorList
            project={project}
            types={["supabase", "clerk"]}
            emptyTitle="No auth provider connected"
            emptyDescription="Connect Supabase Auth or Clerk to protect private routes and manage users."
          />
        </TabsContent>

        {/* Billing */}
        <TabsContent value="billing" className="mt-5">
          {(() => {
            const stripe = (project.connectors ?? []).find(
              (c) => c.type === "stripe"
            );
            return (
              <div className="space-y-4">
                {stripe && stripe.status !== "not_connected" ? (
                  <ConnectorList
                    project={project}
                    types={["stripe"]}
                    emptyTitle="No payments connected"
                    emptyDescription="Connect Stripe to take payments."
                  />
                ) : (
                  <TabEmpty
                    icon={CreditCard}
                    title="Billing not configured"
                    description="No payment provider is connected for this project, and plan management lives in your account settings. Connect Stripe to charge customers, or open Settings for your Origyn plan."
                    action={
                      <div className="flex flex-wrap justify-center gap-2">
                        <Button asChild variant="outline">
                          <Link href="/connectors">
                            <Plug className="size-4" />
                            Connect Stripe
                          </Link>
                        </Button>
                        <Button asChild>
                          <Link href="/settings">
                            <SettingsIcon className="size-4" />
                            Open Settings
                          </Link>
                        </Button>
                      </div>
                    }
                  />
                )}
              </div>
            );
          })()}
        </TabsContent>

        {/* Connectors */}
        <TabsContent value="connectors" className="mt-5">
          <ConnectorList
            project={project}
            types={[
              "github",
              "vercel",
              "supabase",
              "postgres",
              "clerk",
              "stripe",
              "resend",
              "storage",
              "analytics",
              "anthropic",
              "openai",
            ]}
            emptyTitle="No connectors yet"
            emptyDescription="Connect the services this project needs — source, hosting, database, auth, payments and more."
          />
        </TabsContent>

        {/* Deploy */}
        <TabsContent value="deploy" className="mt-5">
          <div className="space-y-4">
            <Alert>
              <Rocket className="size-4" />
              <AlertTitle>One-click deploy is coming soon</AlertTitle>
              <AlertDescription>
                Pushing the build to Vercel from Origyn isn&apos;t wired up yet.
                You can connect GitHub and Vercel now so they&apos;re ready, and
                export your project from the builder&apos;s Deploy panel in the
                meantime.
              </AlertDescription>
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href="/connectors">
                  <Plug className="size-4" />
                  Connect GitHub &amp; Vercel
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={editorHref}>
                  <ExternalLink className="size-4" />
                  Open Deploy panel in Builder
                </Link>
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Launch Passport */}
        <TabsContent value="passport" className="mt-5">
          <Card className="p-6">
            <div className="flex flex-wrap items-center gap-6">
              <ScoreRing
                value={report.score}
                size={120}
                stroke={10}
                label="Ready"
              />
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-foreground">
                  {verdict}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {report.checks.filter((c) => c.status === "pass").length}{" "}
                  passed ·{" "}
                  {report.checks.filter((c) => c.status === "warn").length} to
                  review ·{" "}
                  {report.checks.filter((c) => c.status === "fail").length}{" "}
                  blockers across {report.checks.length} checks.
                </p>
                <Separator className="my-4" />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The Launch Passport is an honest, evidence-backed
                  production-readiness report — auth, database security,
                  payments, performance and more. Green never lies: a skipped or
                  failed check caps the score.
                </p>
                <Button asChild className="mt-5">
                  <Link href="/launch-passport">
                    <ShieldCheck className="size-4" />
                    Open full Launch Passport
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
