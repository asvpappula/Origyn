"use client";

import * as React from "react";
import { Plus, Home, FileText, Trash2 } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { useActiveDoc, useCurrentPage } from "@/lib/store/editor-selectors";
import { BLOCKS, blockMeta } from "@/lib/editor/nodes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BlockMeta } from "@/lib/editor/nodes";

export function LeftPanel() {
  const doc = useActiveDoc();
  const page = useCurrentPage();
  const setPage = useEditorStore((s) => s.setPage);
  const addPage = useEditorStore((s) => s.addPage);
  const select = useEditorStore((s) => s.select);
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId);
  const addNode = useEditorStore((s) => s.addNode);
  const removeNode = useEditorStore((s) => s.removeNode);
  const [tab, setTab] = React.useState<"layers" | "insert">("layers");

  const grouped = React.useMemo(() => {
    const g: Record<string, BlockMeta[]> = {};
    for (const b of BLOCKS) (g[b.category] ??= []).push(b);
    return g;
  }, []);

  if (!doc) return null;

  return (
    <div className="flex h-full flex-col border-r border-border bg-card/40">
      {/* Pages */}
      <div className="border-b border-border p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Pages
          </span>
          <button
            onClick={() => addPage(`Page ${doc.pages.length + 1}`)}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="Add page"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
        <div className="space-y-0.5">
          {doc.pages.map((pg) => (
            <button
              key={pg.id}
              onClick={() => setPage(pg.id)}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
                page?.id === pg.id
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {pg.isHome ? <Home className="size-3.5" /> : <FileText className="size-3.5" />}
              <span className="truncate">{pg.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Layers / Insert toggle */}
      <div className="flex gap-1 p-2">
        {(["layers", "insert"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-md px-2 py-1.5 text-xs font-medium capitalize transition-colors",
              tab === t ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto px-2 pb-3">
        {tab === "layers" ? (
          <div className="space-y-0.5">
            {page?.tree.map((node) => {
              const meta = blockMeta(node.type);
              return (
                <div
                  key={node.id}
                  className={cn(
                    "group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
                    selectedNodeId === node.id
                      ? "bg-origin/10 text-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <button
                    onClick={() => select(node.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    {meta && <meta.icon className="size-3.5 shrink-0" />}
                    <span className="truncate">{node.name}</span>
                  </button>
                  <button
                    onClick={() => removeNode(node.id)}
                    className="opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                    aria-label="Delete block"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              );
            })}
            {!page?.tree.length && (
              <p className="px-2 py-4 text-xs text-muted-foreground">
                Empty page. Add blocks from Insert.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([cat, blocks]) => (
              <div key={cat}>
                <p className="mb-1.5 px-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {cat}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {blocks.map((b) => (
                    <button
                      key={b.type}
                      onClick={() => page && addNode(page.id, b.type)}
                      className="flex flex-col items-start gap-1.5 rounded-lg border border-border bg-card p-2.5 text-left transition-colors hover:border-origin/40 hover:bg-accent"
                    >
                      <b.icon className="size-4 text-origin" />
                      <span className="text-xs font-medium text-foreground">{b.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
