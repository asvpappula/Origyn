"use client";

import * as React from "react";
import { Trash2, ArrowUp, ArrowDown, Sparkles, MousePointerClick } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { useSelectedNode } from "@/lib/store/editor-selectors";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { blockMeta } from "@/lib/editor/nodes";
import { cn } from "@/lib/utils";

const ALIGN = ["left", "center", "right"] as const;
const DENSITY = ["compact", "comfortable", "spacious"] as const;

function humanize(key: string) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

export function InspectorPanel({ onAskAi }: { onAskAi: () => void }) {
  const node = useSelectedNode();
  const updateProps = useEditorStore((s) => s.updateNodeProps);
  const updateStyle = useEditorStore((s) => s.updateNodeStyle);
  const rename = useEditorStore((s) => s.renameNode);
  const remove = useEditorStore((s) => s.removeNode);
  const move = useEditorStore((s) => s.moveNode);

  if (!node) {
    return (
      <div className="grid h-full place-items-center p-8 text-center">
        <div>
          <div className="mx-auto mb-3 grid size-11 place-items-center rounded-xl border border-border bg-card text-muted-foreground">
            <MousePointerClick className="size-5" />
          </div>
          <p className="text-sm font-medium text-foreground">Nothing selected</p>
          <p className="mx-auto mt-1 max-w-[200px] text-xs text-muted-foreground">
            Click any section in the preview to edit its content and style.
          </p>
        </div>
      </div>
    );
  }

  const meta = blockMeta(node.type);
  const entries = Object.entries(node.props).filter(
    ([, v]) =>
      typeof v === "string" ||
      typeof v === "number" ||
      typeof v === "boolean" ||
      (Array.isArray(v) && v.every((x) => typeof x === "string"))
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border p-3">
        <div className="flex items-center gap-2">
          {meta && <meta.icon className="size-4 text-origin" />}
          <span className="text-sm font-medium">{meta?.label ?? node.type}</span>
        </div>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon-sm" onClick={() => move(node.id, -1)} aria-label="Move up">
            <ArrowUp className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => move(node.id, 1)} aria-label="Move down">
            <ArrowDown className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => remove(node.id)} aria-label="Delete" className="text-danger hover:text-danger">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-auto p-4">
        <div>
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">Name</p>
          <Input value={node.name} onChange={(e) => rename(node.id, e.target.value)} />
        </div>

        {/* Style controls */}
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Style</p>
          <div>
            <p className="mb-1.5 text-xs text-muted-foreground">Alignment</p>
            <div className="flex gap-1">
              {ALIGN.map((a) => (
                <button
                  key={a}
                  onClick={() => updateStyle(node.id, { align: a })}
                  className={cn(
                    "flex-1 rounded-md border px-2 py-1.5 text-xs capitalize transition-colors",
                    (node.style?.align ?? "center") === a
                      ? "border-origin bg-origin/10 text-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs text-muted-foreground">Density</p>
            <div className="flex gap-1">
              {DENSITY.map((dn) => (
                <button
                  key={dn}
                  onClick={() => updateStyle(node.id, { density: dn })}
                  className={cn(
                    "flex-1 rounded-md border px-2 py-1.5 text-xs capitalize transition-colors",
                    (node.style?.density ?? "comfortable") === dn
                      ? "border-origin bg-origin/10 text-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  {dn}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content props */}
        {entries.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Content</p>
            {entries.map(([key, value]) => (
              <div key={key}>
                <p className="mb-1.5 text-xs text-muted-foreground">{humanize(key)}</p>
                {typeof value === "boolean" ? (
                  <Switch
                    checked={value}
                    onCheckedChange={(v) => updateProps(node.id, { [key]: v })}
                  />
                ) : typeof value === "number" ? (
                  <Input
                    type="number"
                    value={value}
                    onChange={(e) => updateProps(node.id, { [key]: Number(e.target.value) })}
                  />
                ) : Array.isArray(value) ? (
                  <Textarea
                    value={value.join("\n")}
                    onChange={(e) =>
                      updateProps(node.id, { [key]: e.target.value.split("\n") })
                    }
                    className="min-h-[72px] font-mono text-xs"
                  />
                ) : (value as string).length > 40 ? (
                  <Textarea
                    value={value as string}
                    onChange={(e) => updateProps(node.id, { [key]: e.target.value })}
                  />
                ) : (
                  <Input
                    value={value as string}
                    onChange={(e) => updateProps(node.id, { [key]: e.target.value })}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-border p-3">
        <Button variant="outline" className="w-full" onClick={onAskAi}>
          <Sparkles className="size-4 text-origin" />
          Ask AI to change this
        </Button>
      </div>
    </div>
  );
}
