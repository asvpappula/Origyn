"use client";

import * as React from "react";
import {
  PreviewThemeProvider,
  palette,
  type PreviewTheme,
} from "@/lib/editor/preview-theme";
import { Block } from "@/components/editor/preview/blocks";
import { SelectableNode } from "@/components/editor/preview/selectable-node";
import type { Page } from "@/lib/types";

export function Canvas({
  page,
  theme,
  selectedNodeId,
  onSelect,
  interactive = true,
}: {
  page?: Page;
  theme: PreviewTheme;
  selectedNodeId?: string | null;
  onSelect?: (id: string | null) => void;
  interactive?: boolean;
}) {
  const p = palette(theme);
  return (
    <PreviewThemeProvider theme={theme}>
      <div
        style={{
          background: p.bg,
          color: p.text,
          fontFamily: theme.font === "serif" ? "var(--font-serif)" : undefined,
        }}
        onClick={() => interactive && onSelect?.(null)}
      >
        {page?.tree.length ? (
          page.tree.map((node) =>
            interactive ? (
              <SelectableNode
                key={node.id}
                node={node}
                selected={selectedNodeId === node.id}
                onSelect={onSelect}
              >
                <Block node={node} />
              </SelectableNode>
            ) : (
              <Block key={node.id} node={node} />
            )
          )
        ) : (
          <div className="grid min-h-[200px] place-items-center p-10 text-sm" style={{ color: p.muted }}>
            This page is empty. Add a block from the left panel.
          </div>
        )}
      </div>
    </PreviewThemeProvider>
  );
}
