"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import type { ProjectDoc } from "@/lib/store/editor-store";
import type { Page, PageNode } from "@/lib/types";

export function useActiveDoc(): ProjectDoc | undefined {
  return useEditorStore((s) =>
    s.activeProjectId ? s.docs[s.activeProjectId] : undefined
  );
}

export function useCurrentPage(): Page | undefined {
  return useEditorStore((s) => {
    const id = s.activeProjectId;
    const doc = id ? s.docs[id] : undefined;
    if (!doc) return undefined;
    return doc.pages.find((p) => p.id === s.currentPageId) ?? doc.pages[0];
  });
}

export function useSelectedNode(): PageNode | null {
  return useEditorStore((s) => {
    const id = s.activeProjectId;
    const doc = id ? s.docs[id] : undefined;
    if (!doc || !s.selectedNodeId) return null;
    for (const pg of doc.pages) {
      const n = pg.tree.find((x) => x.id === s.selectedNodeId);
      if (n) return n;
    }
    return null;
  });
}
