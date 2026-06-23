"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  DashboardToolbar,
  type DashboardFilter,
} from "@/components/dashboard/dashboard-toolbar";
import { ProjectCard } from "@/components/dashboard/project-card";
import {
  DashboardEmptyState,
  NoResults,
} from "@/components/dashboard/empty-state";
import { DashboardStatus } from "@/components/dashboard/dashboard-status";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/visual/score-ring";
import { staggerContainer } from "@/lib/motion";
import { projectStatusMeta } from "@/lib/data/project-status";
import { useProjectsStore } from "@/lib/store/projects-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

function FeaturedProject({ project }: { project: Project }) {
  const status = projectStatusMeta[project.status];
  const href = `/project/${project.id}/editor`;
  return (
    <div className="border-glow relative mb-4 overflow-hidden rounded-2xl">
      <div className="relative grid items-center gap-6 rounded-2xl border border-border bg-card p-6 shadow-soft sm:grid-cols-[1fr_auto]">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="origin">Jump back in</Badge>
            <Badge variant={status.variant}>
              <span className={cn("size-1.5 rounded-full", status.dot)} />
              {status.label}
            </Badge>
          </div>
          <h2 className="truncate text-xl font-semibold text-foreground">
            {project.name}
          </h2>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
            {project.idea}
          </p>
          <Button asChild className="group mt-4 w-fit">
            <Link href={href}>
              Continue editing
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
        {project.readinessScore != null && (
          <div className="relative hidden justify-self-end sm:block">
            <ScoreRing
              value={project.readinessScore}
              size={96}
              stroke={8}
              label="Ready"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <Skeleton className="mb-4 h-28 w-full rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-52 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function DashboardClient() {
  const hydrated = useHydrated();
  const dataReady = useAuthStore((s) => s.dataReady);
  const projects = useProjectsStore((s) => s.projects);
  const seedIfEmpty = useProjectsStore((s) => s.seedIfEmpty);
  const user = useAuthStore((s) => s.user);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<DashboardFilter>("all");

  React.useEffect(() => {
    // Demo projects are only seeded in local/mock mode; real accounts start clean.
    if (dataReady && !isSupabaseConfigured()) seedIfEmpty();
  }, [dataReady, seedIfEmpty]);

  if (!hydrated || !dataReady) {
    return (
      <div className="container py-8">
        <DashboardSkeleton />
      </div>
    );
  }

  const sorted = [...projects].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  const q = query.trim().toLowerCase();
  const filtered = sorted.filter(
    (p) =>
      (filter === "all" || p.status === filter) &&
      (p.name.toLowerCase().includes(q) || p.idea.toLowerCase().includes(q))
  );

  const showFeatured = projects.length > 0 && filter === "all" && q === "";
  const featured = showFeatured ? sorted[0] : null;
  const gridProjects = featured
    ? filtered.filter((p) => p.id !== featured.id)
    : filtered;

  return (
    <div className="container py-8">
      <DashboardStatus />
      <DashboardToolbar
        query={query}
        onQuery={setQuery}
        filter={filter}
        onFilter={setFilter}
        count={projects.length}
        userName={user?.name}
      />

      {projects.length === 0 ? (
        <DashboardEmptyState />
      ) : (
        <>
          {featured && <FeaturedProject project={featured} />}
          {filtered.length === 0 ? (
            <NoResults
              onClear={() => {
                setQuery("");
                setFilter("all");
              }}
            />
          ) : (
            <motion.div
              key={`${filter}-${q}`}
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {gridProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
