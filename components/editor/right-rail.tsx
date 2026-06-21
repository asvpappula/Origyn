"use client";

import * as React from "react";
import {
  SlidersHorizontal,
  Sparkles,
  Shuffle,
  Palette,
  History,
  ShieldCheck,
  Rocket,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { InspectorPanel } from "@/components/editor/panels/inspector-panel";
import { AiChatPanel } from "@/components/editor/panels/ai-chat-panel";
import { VariationsPanel } from "@/components/editor/panels/variations-panel";
import { BrandPanel } from "@/components/editor/panels/brand-panel";
import { VersionsPanel } from "@/components/editor/panels/versions-panel";
import { ReadinessPanel } from "@/components/editor/panels/readiness-panel";
import { DeployPanel } from "@/components/editor/panels/deploy-panel";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type PanelId =
  | "inspect"
  | "ai"
  | "variations"
  | "brand"
  | "versions"
  | "readiness"
  | "deploy";

const items: { id: PanelId; icon: LucideIcon; label: string }[] = [
  { id: "ai", icon: Sparkles, label: "AI chat" },
  { id: "inspect", icon: SlidersHorizontal, label: "Inspector" },
  { id: "variations", icon: Shuffle, label: "Variations" },
  { id: "brand", icon: Palette, label: "Brand & polish" },
  { id: "versions", icon: History, label: "Versions" },
  { id: "readiness", icon: ShieldCheck, label: "Readiness" },
  { id: "deploy", icon: Rocket, label: "Deploy" },
];

export function RightRail({
  active,
  setActive,
  projectId,
}: {
  active: PanelId;
  setActive: (p: PanelId) => void;
  projectId: string;
}) {
  return (
    <div className="flex h-full">
      <div className="min-w-0 flex-1 overflow-hidden">
        {active === "ai" && <AiChatPanel />}
        {active === "inspect" && <InspectorPanel onAskAi={() => setActive("ai")} />}
        {active === "variations" && <VariationsPanel />}
        {active === "brand" && <BrandPanel />}
        {active === "versions" && <VersionsPanel />}
        {active === "readiness" && <ReadinessPanel projectId={projectId} />}
        {active === "deploy" && <DeployPanel projectId={projectId} />}
      </div>
      <div className="flex w-12 shrink-0 flex-col items-center gap-1 border-l border-border bg-card/40 py-2">
        {items.map((it) => (
          <Tooltip key={it.id}>
            <TooltipTrigger asChild>
              <button
                onClick={() => setActive(it.id)}
                aria-label={it.label}
                className={cn(
                  "grid size-9 place-items-center rounded-lg transition-colors",
                  active === it.id
                    ? "bg-origin/10 text-origin"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <it.icon className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="left">{it.label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
