import type { BadgeProps } from "@/components/ui/badge";
import type { ProjectStatus } from "@/lib/types";

export const projectStatusMeta: Record<
  ProjectStatus,
  { label: string; variant: NonNullable<BadgeProps["variant"]>; dot: string }
> = {
  draft: { label: "Draft", variant: "muted", dot: "bg-muted-foreground" },
  planning: { label: "Planning", variant: "info", dot: "bg-info" },
  generating: { label: "Generating", variant: "warning", dot: "bg-warning" },
  ready: { label: "Ready", variant: "origin", dot: "bg-origin" },
  deployed: { label: "Deployed", variant: "success", dot: "bg-success" },
  error: { label: "Error", variant: "danger", dot: "bg-danger" },
};
