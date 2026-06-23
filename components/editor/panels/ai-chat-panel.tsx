"use client";

import * as React from "react";
import Link from "next/link";
import { Send, Sparkles, Loader2, Undo2, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { useEditorStore } from "@/lib/store/editor-store";
import { useActiveDoc, useCurrentPage, useSelectedNode } from "@/lib/store/editor-selectors";
import { requestEditResult, OutOfCreditsError } from "@/lib/ai/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

const SUGGESTIONS = [
  "Make this more premium",
  "Use a darker theme",
  "Add a pricing toggle",
  "Make it feel like Linear",
  "Add animations",
  "Make it mobile friendly",
];

/** A subtle, honest marker shown on assistant messages whose result came from
 *  the deterministic local fallback rather than a real AI provider. */
function SimulatedBadge() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link href="/ai-providers" aria-label="Local preview — add an AI provider key">
          <Badge
            variant="muted"
            className="cursor-help px-1.5 py-0 text-[10px] font-normal"
          >
            <FlaskConical className="size-3" /> Simulated
          </Badge>
        </Link>
      </TooltipTrigger>
      <TooltipContent className="max-w-[220px]">
        Local preview — add an AI provider key in Settings to use real AI.
      </TooltipContent>
    </Tooltip>
  );
}

function ChatBubble({
  m,
  simulated,
  onUndo,
}: {
  m: ChatMessage;
  simulated?: boolean;
  onUndo: () => void;
}) {
  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground">
          {m.content}
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-start">
      <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2.5 text-sm text-foreground">
        <p className="leading-relaxed">{m.content}</p>
        {m.kind === "edit" && (
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2">
            <span className="font-mono text-[11px] text-muted-foreground">{m.diffSummary}</span>
            <div className="flex items-center gap-2">
              {simulated && <SimulatedBadge />}
              <button
                onClick={onUndo}
                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <Undo2 className="size-3" /> Undo
              </button>
            </div>
          </div>
        )}
        {simulated && m.kind !== "edit" && (
          <div className="mt-2 border-t border-border pt-2">
            <SimulatedBadge />
          </div>
        )}
      </div>
    </div>
  );
}

export function AiChatPanel() {
  const doc = useActiveDoc();
  const page = useCurrentPage();
  const node = useSelectedNode();
  const addChat = useEditorStore((s) => s.addChat);
  const applyAiPatch = useEditorStore((s) => s.applyAiPatch);
  const undo = useEditorStore((s) => s.undo);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  // Ids of assistant messages whose result came from the local fallback, so we
  // can honestly mark them "Simulated". Kept in component state because the
  // persisted ChatMessage shape has no such field.
  const [simulatedIds, setSimulatedIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const send = async (text?: string) => {
    const command = (text ?? input).trim();
    if (!command || busy || !doc || !page) return;
    setInput("");
    addChat({ role: "user", kind: "message", content: command, targetNodeId: node?.id });
    setBusy(true);
    try {
      const { patch, simulated } = await requestEditResult(command, {
        pages: doc.pages,
        currentPageId: page.id,
        selectedNode: node,
        theme: doc.theme,
      });
      applyAiPatch(patch);
      // applyAiPatch appends the assistant reply (when patch.chat is set);
      // tag that just-added message so its bubble shows the honest indicator.
      if (simulated) {
        const id = useEditorStore.getState().activeProjectId;
        const chat = id ? useEditorStore.getState().docs[id]?.chat : undefined;
        const last = chat?.[chat.length - 1];
        if (last && last.role === "assistant") {
          setSimulatedIds((prev) => new Set(prev).add(last.id));
        }
      }
    } catch (e) {
      if (e instanceof OutOfCreditsError) {
        toast.error("You're out of AI credits", {
          description: "Upgrade your plan to keep editing.",
          action: {
            label: "Upgrade",
            onClick: () => {
              window.location.href = "/pricing";
            },
          },
        });
      } else {
        toast.error("Could not apply that edit");
      }
    } finally {
      setBusy(false);
    }
  };

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [doc?.chat.length, busy]);

  return (
    <div className="flex h-full flex-col">
      <TooltipProvider delayDuration={150}>
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-auto p-4">
          {doc?.chat.map((m) => (
            <ChatBubble
              key={m.id}
              m={m}
              simulated={simulatedIds.has(m.id)}
              onUndo={undo}
            />
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-3 animate-spin text-origin" /> Origyn is editing…
            </div>
          )}
        </div>
      </TooltipProvider>

      <div className="border-t border-border p-3">
        {node && (
          <div className="mb-2">
            <Badge variant="origin">
              <Sparkles className="size-3" /> Editing: {node.name}
            </Badge>
          </div>
        )}
        <div className="mb-2 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              disabled={busy}
              className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
        <div className="relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={node ? `Change ${node.name}…` : "Describe a change…"}
            className="min-h-[64px] pr-12"
          />
          <Button
            size="icon-sm"
            className="absolute bottom-2 right-2"
            onClick={() => send()}
            disabled={busy || !input.trim()}
            aria-label="Send"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
