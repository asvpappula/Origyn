import { connectorByType } from "@/lib/data/connectors";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

const statusRing: Record<string, string> = {
  verified: "border-success/50 bg-success/10 text-success",
  connected: "border-origin/50 bg-origin/10 text-origin",
  connecting: "border-info/50 bg-info/10 text-info",
  error: "border-danger/50 bg-danger/10 text-danger",
  not_connected: "border-border bg-muted text-muted-foreground/60",
};

export function ConnectorDots({
  connectors,
  max = 5,
}: {
  connectors?: Project["connectors"];
  max?: number;
}) {
  if (!connectors?.length) {
    return <span className="text-xs text-muted-foreground">No connectors</span>;
  }
  const shown = connectors.slice(0, max);
  const extra = connectors.length - shown.length;

  return (
    <div className="flex items-center gap-1">
      {shown.map((c) => {
        const meta = connectorByType(c.type);
        const Icon = meta?.icon;
        return (
          <Tooltip key={c.type}>
            <TooltipTrigger asChild>
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-md border",
                  statusRing[c.status] ?? statusRing.not_connected
                )}
              >
                {Icon && <Icon className="size-3" />}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {meta?.label}: {c.status.replace(/_/g, " ")}
            </TooltipContent>
          </Tooltip>
        );
      })}
      {extra > 0 && (
        <span className="text-xs text-muted-foreground">+{extra}</span>
      )}
    </div>
  );
}
