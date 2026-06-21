"use client";

import * as React from "react";
import { Check, Shuffle } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { useActiveDoc, useCurrentPage } from "@/lib/store/editor-selectors";
import { Canvas } from "@/components/editor/preview/canvas";
import { Button } from "@/components/ui/button";
import type { PreviewTheme } from "@/lib/editor/preview-theme";

const VARIANTS: { label: string; theme: Partial<PreviewTheme> }[] = [
  { label: "Emerald · dark", theme: { accent: "#00c281", mode: "dark", radius: 12 } },
  { label: "Indigo · Linear", theme: { accent: "#7c8cf8", mode: "dark", radius: 8 } },
  { label: "Violet · Stripe", theme: { accent: "#635bff", mode: "light", radius: 12 } },
  { label: "Mono · Vercel", theme: { accent: "#fafafa", mode: "dark", radius: 6 } },
  { label: "Blue · YC", theme: { accent: "#2563eb", mode: "light", radius: 10 } },
];

export function VariationsPanel() {
  const doc = useActiveDoc();
  const page = useCurrentPage();
  const applyAiPatch = useEditorStore((s) => s.applyAiPatch);
  if (!doc || !page) return null;

  const apply = (v: (typeof VARIANTS)[number]) =>
    applyAiPatch({
      theme: v.theme,
      summary: `Applied the "${v.label}" variation.`,
      label: `Variation: ${v.label}`,
      chat: `Applied the ${v.label} variation. Your previous look is saved in version history if you want it back.`,
      author: "user",
    });

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <div className="flex items-center gap-2">
          <Shuffle className="size-4 text-origin" />
          <span className="text-sm font-medium">Design variations</span>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Pick a direction for “{page.name}”. Rejected looks stay in history.
        </p>
      </div>
      <div className="flex-1 space-y-3 overflow-auto p-3">
        {VARIANTS.map((v) => {
          const theme = { ...doc.theme, ...v.theme } as PreviewTheme;
          const active =
            doc.theme.accent.toLowerCase() === (v.theme.accent ?? "").toLowerCase() &&
            doc.theme.mode === v.theme.mode;
          return (
            <div key={v.label} className="overflow-hidden rounded-xl border border-border">
              <div className="pointer-events-none h-36 overflow-hidden bg-background">
                <div style={{ width: 1280, zoom: 0.26 }}>
                  <Canvas page={page} theme={theme} interactive={false} />
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border bg-card p-2.5">
                <span className="text-sm">{v.label}</span>
                <Button size="sm" variant={active ? "secondary" : "default"} onClick={() => apply(v)}>
                  <Check className="size-3.5" />
                  {active ? "Applied" : "Apply"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
