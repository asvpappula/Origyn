"use client";

import * as React from "react";
import { Terminal, ChevronDown, ChevronUp, Check, Info, AlertTriangle, X } from "lucide-react";
import { useActiveDoc } from "@/lib/store/editor-selectors";
import type { LogEntry } from "@/lib/store/editor-store";

function LevelIcon({ level }: { level: LogEntry["level"] }) {
  if (level === "success") return <Check className="size-3 text-success" />;
  if (level === "warn") return <AlertTriangle className="size-3 text-warning" />;
  if (level === "error") return <X className="size-3 text-danger" />;
  return <Info className="size-3 text-muted-foreground" />;
}

export function LogsBar() {
  const doc = useActiveDoc();
  const [open, setOpen] = React.useState(false);
  const logs = [...(doc?.logs ?? [])].reverse();

  return (
    <div className="shrink-0 border-t border-border bg-card/60">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <Terminal className="size-3.5" />
        <span className="font-medium">Activity</span>
        <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">{logs.length}</span>
        {logs[0] && <span className="ml-2 truncate text-muted-foreground">{logs[0].message}</span>}
        {open ? (
          <ChevronDown className="ml-auto size-3.5" />
        ) : (
          <ChevronUp className="ml-auto size-3.5" />
        )}
      </button>
      {open && (
        <div className="max-h-40 space-y-0.5 overflow-auto border-t border-border px-3 py-2">
          {logs.map((l) => (
            <div key={l.id} className="flex items-center gap-2 py-0.5 font-mono text-[11px]">
              <LevelIcon level={l.level} />
              <span className="text-muted-foreground">
                {new Date(l.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
              <span className="text-foreground">{l.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
