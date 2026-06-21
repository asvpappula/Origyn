"use client";

import * as React from "react";
import { Wand2, Smartphone, Contrast, Ruler, Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { useActiveDoc, useCurrentPage, useSelectedNode } from "@/lib/store/editor-selectors";
import { requestEdit } from "@/lib/ai/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScoreRing } from "@/components/visual/score-ring";
import { cn } from "@/lib/utils";
import type { PreviewTheme } from "@/lib/editor/preview-theme";

const ACCENTS = ["#00c281", "#7c8cf8", "#635bff", "#2563eb", "#f97316", "#ec4899", "#14b8a6", "#fafafa"];
const FONTS = ["sans", "serif", "mono"] as const;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function Seg({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 rounded-md border px-2 py-1.5 text-xs capitalize transition-colors",
        active ? "border-origin bg-origin/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function ScoreLine({ icon: Icon, label, ok }: { icon: LucideIcon; label: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="size-3 text-muted-foreground" />
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("ml-auto", ok ? "text-success" : "text-warning")}>{ok ? "Pass" : "Review"}</span>
    </div>
  );
}

function polishScore(theme: PreviewTheme): number {
  let s = 64;
  if (theme.animate) s += 10;
  if (theme.density === "comfortable") s += 12;
  if (theme.density === "spacious") s += 8;
  if (theme.radius >= 6 && theme.radius <= 16) s += 8;
  if (theme.accent !== "#ffffff") s += 4;
  return Math.min(98, s);
}

export function BrandPanel() {
  const doc = useActiveDoc();
  const page = useCurrentPage();
  const node = useSelectedNode();
  const setTheme = useEditorStore((s) => s.setTheme);
  const setBrandKit = useEditorStore((s) => s.setBrandKit);
  const applyAiPatch = useEditorStore((s) => s.applyAiPatch);
  if (!doc) return null;
  const theme = doc.theme;
  const polish = polishScore(theme);

  const runFix = async (cmd: string) => {
    if (!page) return;
    const patch = await requestEdit(cmd, {
      pages: doc.pages,
      currentPageId: page.id,
      selectedNode: node,
      theme,
    });
    applyAiPatch(patch);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <span className="text-sm font-medium">Brand & polish</span>
      </div>
      <div className="flex-1 space-y-5 overflow-auto p-4">
        <Field label="Brand name">
          <Input value={doc.brandKit.name} onChange={(e) => setBrandKit({ name: e.target.value })} />
        </Field>

        <Field label="Accent color">
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map((c) => (
              <button
                key={c}
                onClick={() => setTheme({ accent: c })}
                aria-label={`Accent ${c}`}
                className={cn(
                  "size-7 rounded-full border-2 transition-transform hover:scale-110",
                  theme.accent.toLowerCase() === c ? "border-foreground" : "border-transparent"
                )}
                style={{ background: c }}
              />
            ))}
            <input
              type="color"
              value={theme.accent}
              onChange={(e) => setTheme({ accent: e.target.value })}
              aria-label="Custom accent"
              className="size-7 cursor-pointer rounded-full border border-border bg-transparent p-0"
            />
          </div>
        </Field>

        <Field label="Mode">
          <div className="flex gap-1">
            {(["light", "dark"] as const).map((m) => (
              <Seg key={m} active={theme.mode === m} onClick={() => setTheme({ mode: m })}>
                {m}
              </Seg>
            ))}
          </div>
        </Field>

        <Field label="Headline font">
          <div className="flex gap-1">
            {FONTS.map((f) => (
              <Seg key={f} active={theme.font === f} onClick={() => setTheme({ font: f })}>
                {f}
              </Seg>
            ))}
          </div>
        </Field>

        <Field label={`Corner radius · ${theme.radius}px`}>
          <input
            type="range"
            min={0}
            max={20}
            value={theme.radius}
            onChange={(e) => setTheme({ radius: Number(e.target.value) })}
            className="w-full accent-origin"
          />
        </Field>

        <Field label="Personality">
          <div className="flex flex-wrap gap-1.5">
            {doc.brandKit.personality.map((t) => (
              <span key={t} className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground">
                {t}
              </span>
            ))}
          </div>
        </Field>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center gap-4">
            <ScoreRing value={polish} size={72} stroke={7} label="Polish" />
            <div className="flex-1 space-y-1.5 text-xs">
              <ScoreLine icon={Contrast} label="Contrast" ok />
              <ScoreLine icon={Smartphone} label="Mobile" ok={theme.density !== "spacious"} />
              <ScoreLine icon={Ruler} label="Spacing" ok />
            </div>
          </div>
          <div className="space-y-2">
            <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => runFix("make it more premium")}>
              <Wand2 className="size-3.5 text-origin" /> Make it premium
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => runFix("improve the layout and spacing")}>
              <Ruler className="size-3.5" /> Improve layout
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => runFix("make it mobile friendly")}>
              <Smartphone className="size-3.5" /> Fix mobile
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
