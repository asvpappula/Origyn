"use client";

import { Sparkles, User, Cog, RotateCcw, Undo2 } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { useActiveDoc } from "@/lib/store/editor-selectors";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, timeAgo } from "@/lib/utils";
import type { EditorVersion } from "@/lib/store/editor-store";

function AuthorIcon({ author }: { author: EditorVersion["author"] }) {
  if (author === "ai") return <Sparkles className="size-3 text-origin" />;
  if (author === "system") return <Cog className="size-3" />;
  return <User className="size-3" />;
}

export function VersionsPanel() {
  const doc = useActiveDoc();
  const restore = useEditorStore((s) => s.restoreVersion);
  const undo = useEditorStore((s) => s.undo);
  const checkpoint = useEditorStore((s) => s.checkpoint);
  const versions = [...(doc?.versions ?? [])].reverse();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border p-3">
        <span className="text-sm font-medium">Version history</span>
        <div className="flex gap-1">
          <Button variant="outline" size="sm" onClick={undo}>
            <Undo2 className="size-3.5" /> Undo
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => checkpoint("Checkpoint", "user", "You saved a checkpoint.")}
          >
            Save
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-3">
        <div className="relative space-y-1 pl-4">
          <div className="absolute bottom-3 left-[7px] top-3 w-px bg-border" />
          {versions.map((v, i) => (
            <div key={v.id} className="relative">
              <span
                className={cn(
                  "absolute -left-[13px] top-3 size-2.5 rounded-full border-2 border-background",
                  i === 0 ? "bg-origin" : "bg-muted-foreground"
                )}
              />
              <div className="rounded-lg p-2.5 transition-colors hover:bg-accent">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground">{v.label}</span>
                  {i === 0 ? (
                    <Badge variant="origin">Current</Badge>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => restore(v.id)}>
                      <RotateCcw className="size-3" /> Restore
                    </Button>
                  )}
                </div>
                {v.summary && (
                  <p className="mt-0.5 text-xs text-muted-foreground">{v.summary}</p>
                )}
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <AuthorIcon author={v.author} />
                  <span className="capitalize">{v.author}</span> · {timeAgo(v.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
