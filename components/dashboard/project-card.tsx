"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MoreHorizontal, Trash2, ExternalLink, Copy, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConnectorDots } from "@/components/dashboard/connector-dots";
import { projectStatusMeta } from "@/lib/data/project-status";
import { appTypeById } from "@/lib/data/app-types";
import { stylePackById } from "@/lib/data/style-packs";
import { staggerItem } from "@/lib/motion";
import { useProjectsStore } from "@/lib/store/projects-store";
import { cn, timeAgo, uid } from "@/lib/utils";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  const status = projectStatusMeta[project.status];
  const appType = appTypeById(project.appType);
  const style = stylePackById(project.stylePackId);
  const deleteProject = useProjectsStore((s) => s.deleteProject);
  const addProject = useProjectsStore((s) => s.addProject);

  const href = `/project/${project.id}`;
  const editorHref = `/project/${project.id}/editor`;
  const score = project.readinessScore;
  const scoreColor =
    score == null
      ? "bg-muted-foreground"
      : score >= 80
        ? "bg-origin"
        : score >= 55
          ? "bg-warning"
          : "bg-danger";

  const duplicate = () => {
    const now = new Date().toISOString();
    addProject({
      ...project,
      id: uid("proj"),
      name: `${project.name} copy`,
      slug: `${project.slug}-copy`,
      createdAt: now,
      updatedAt: now,
    });
    toast.success("Project duplicated");
  };

  const remove = () => {
    deleteProject(project.id);
    toast.success(`Deleted “${project.name}”`);
  };

  return (
    <motion.div variants={staggerItem} layout>
      <Card className="group relative h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:border-origin/40 hover:shadow-elevated">
        <div className="flex items-start justify-between gap-2 p-5 pb-3">
          <div className="min-w-0">
            <Link
              href={href}
              className="block truncate text-base font-semibold text-foreground transition-colors hover:text-origin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {project.name}
            </Link>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {appType?.label}
              {style ? ` · ${style.label}` : ""}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Badge variant={status.variant}>
              <span className={cn("size-1.5 rounded-full", status.dot)} />
              {status.label}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger
                className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-hover:opacity-100"
                aria-label="Project actions"
              >
                <MoreHorizontal className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={href}>
                    <ExternalLink />
                    View project
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={editorHref}>
                    <Pencil />
                    Open in builder
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={duplicate}>
                  <Copy />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="danger" onClick={remove}>
                  <Trash2 />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <p className="line-clamp-2 px-5 text-sm leading-relaxed text-muted-foreground">
          {project.idea}
        </p>

        <div className="mt-4 space-y-3 border-t border-border bg-background/30 p-5 pt-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Readiness</span>
              <span className="font-mono tabular text-foreground">
                {score == null ? "—" : score}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full transition-all", scoreColor)}
                style={{ width: `${score ?? 0}%` }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <ConnectorDots connectors={project.connectors} />
            <span className="text-xs text-muted-foreground">
              {timeAgo(project.updatedAt)}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
