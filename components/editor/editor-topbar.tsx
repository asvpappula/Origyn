"use client";

import Link from "next/link";
import {
  ChevronLeft,
  ChevronDown,
  Monitor,
  Tablet,
  Smartphone,
  Minus,
  Plus,
  Undo2,
  Save,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { useActiveDoc, useCurrentPage } from "@/lib/store/editor-selectors";
import { Button } from "@/components/ui/button";
import { OrigynMark } from "@/components/brand/logo";
import { CreditMeter } from "@/components/editor/credit-meter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Device } from "@/lib/store/editor-store";
import type { PanelId } from "@/components/editor/right-rail";

const devices: [Device, LucideIcon][] = [
  ["desktop", Monitor],
  ["tablet", Tablet],
  ["mobile", Smartphone],
];

export function EditorTopbar({
  projectName,
  onOpenPanel,
}: {
  projectName: string;
  onOpenPanel: (p: PanelId) => void;
}) {
  const doc = useActiveDoc();
  const page = useCurrentPage();
  const device = useEditorStore((s) => s.device);
  const setDevice = useEditorStore((s) => s.setDevice);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const setPage = useEditorStore((s) => s.setPage);
  const undo = useEditorStore((s) => s.undo);
  const checkpoint = useEditorStore((s) => s.checkpoint);
  const score = doc?.readiness?.score;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/50 px-3">
      <div className="flex min-w-0 items-center gap-2">
        <Link
          href="/dashboard"
          className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label="Back to dashboard"
        >
          <ChevronLeft className="size-4" />
        </Link>
        <OrigynMark className="size-5 text-foreground" />
        <span className="truncate text-sm font-medium text-foreground">{projectName}</span>
        <DropdownMenu>
          <DropdownMenuTrigger className="ml-1 inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {page?.name ?? "Page"}
            <ChevronDown className="size-3" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {doc?.pages.map((pg) => (
              <DropdownMenuItem key={pg.id} onClick={() => setPage(pg.id)}>
                {pg.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="hidden items-center gap-2 md:flex">
        <div className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5">
          {devices.map(([d, Icon]) => (
            <button
              key={d}
              onClick={() => setDevice(d)}
              aria-label={d}
              className={cn(
                "grid size-7 place-items-center rounded-md transition-colors",
                device === d ? "bg-background text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border px-1 py-0.5">
          <button onClick={() => setZoom(zoom - 0.1)} className="grid size-6 place-items-center text-muted-foreground hover:text-foreground" aria-label="Zoom out">
            <Minus className="size-3.5" />
          </button>
          <span className="w-10 text-center font-mono text-xs tabular text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <button onClick={() => setZoom(zoom + 0.1)} className="grid size-6 place-items-center text-muted-foreground hover:text-foreground" aria-label="Zoom in">
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <CreditMeter />
        <Button variant="ghost" size="icon-sm" onClick={undo} aria-label="Undo">
          <Undo2 className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => checkpoint("Checkpoint", "user", "You saved a checkpoint.")}
          aria-label="Save checkpoint"
        >
          <Save className="size-4" />
        </Button>
        {score != null && (
          <button
            onClick={() => onOpenPanel("readiness")}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1.5 text-xs transition-colors hover:bg-accent"
          >
            <ShieldCheck className="size-3.5 text-origin" />
            <span className="font-mono tabular text-foreground">{score}</span>
          </button>
        )}
        <Button size="sm" onClick={() => onOpenPanel("deploy")}>
          <Rocket className="size-4" />
          Deploy
        </Button>
      </div>
    </header>
  );
}
