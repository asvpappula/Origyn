import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Page,
  PageNode,
  BrandKit,
  ChatMessage,
  ReadinessReport,
  NodeType,
} from "@/lib/types";
import type { PreviewTheme } from "@/lib/editor/preview-theme";
import { createNode } from "@/lib/editor/nodes";
import { uid } from "@/lib/utils";
import { origynStorage } from "@/lib/store/supabase-storage";

export interface LogEntry {
  id: string;
  ts: string;
  level: "info" | "success" | "warn" | "error";
  message: string;
}

export interface EditorVersion {
  id: string;
  label: string;
  summary: string;
  author: "user" | "ai" | "system";
  createdAt: string;
  snapshot: { pages: Page[]; theme: PreviewTheme; brandKit: BrandKit };
}

export interface ProjectDoc {
  pages: Page[];
  theme: PreviewTheme;
  brandKit: BrandKit;
  versions: EditorVersion[];
  chat: ChatMessage[];
  logs: LogEntry[];
  readiness?: ReadinessReport;
}

export interface AiPatch {
  pages?: Page[];
  theme?: Partial<PreviewTheme>;
  brandKit?: Partial<BrandKit>;
  summary: string;
  label: string;
  chat?: string;
  author?: "user" | "ai" | "system";
}

export type Device = "desktop" | "tablet" | "mobile";

interface EditorState {
  docs: Record<string, ProjectDoc>;
  activeProjectId: string | null;
  currentPageId: string | null;
  selectedNodeId: string | null;
  device: Device;
  zoom: number;

  hasDoc: (projectId: string) => boolean;
  createDoc: (
    projectId: string,
    doc: Pick<ProjectDoc, "pages" | "theme" | "brandKit">
  ) => void;
  loadProject: (projectId: string) => void;

  select: (nodeId: string | null) => void;
  setPage: (pageId: string) => void;
  setDevice: (d: Device) => void;
  setZoom: (z: number) => void;

  updateNodeProps: (nodeId: string, patch: Record<string, unknown>) => void;
  updateNodeStyle: (nodeId: string, patch: Record<string, unknown>) => void;
  renameNode: (nodeId: string, name: string) => void;
  addNode: (pageId: string, type: NodeType, index?: number) => void;
  removeNode: (nodeId: string) => void;
  moveNode: (nodeId: string, dir: -1 | 1) => void;
  addPage: (name: string) => void;

  setTheme: (patch: Partial<PreviewTheme>) => void;
  setBrandKit: (patch: Partial<BrandKit>) => void;

  checkpoint: (label: string, author?: EditorVersion["author"], summary?: string) => void;
  applyAiPatch: (patch: AiPatch) => void;
  undo: () => void;
  restoreVersion: (versionId: string) => void;

  addChat: (msg: Omit<ChatMessage, "id" | "createdAt" | "projectId">) => void;
  addLog: (level: LogEntry["level"], message: string) => void;
  setReadiness: (report: ReadinessReport) => void;
  clearDoc: (projectId: string) => void;
  reset: () => void;
}

const now = () => new Date().toISOString();

function findPageOfNode(pages: Page[], nodeId: string): Page | undefined {
  return pages.find((pg) => pg.tree.some((n) => n.id === nodeId));
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => {
      const mutateDoc = (fn: (doc: ProjectDoc) => ProjectDoc) =>
        set((s) => {
          const id = s.activeProjectId;
          if (!id || !s.docs[id]) return {};
          return { docs: { ...s.docs, [id]: fn(s.docs[id]) } };
        });

      const snapshot = (doc: ProjectDoc) => ({
        pages: structuredClone(doc.pages),
        theme: structuredClone(doc.theme),
        brandKit: structuredClone(doc.brandKit),
      });

      return {
        docs: {},
        activeProjectId: null,
        currentPageId: null,
        selectedNodeId: null,
        device: "desktop",
        zoom: 1,

        hasDoc: (projectId) => !!get().docs[projectId],

        createDoc: (projectId, doc) =>
          set((s) => {
            const initial: ProjectDoc = {
              pages: doc.pages,
              theme: doc.theme,
              brandKit: doc.brandKit,
              versions: [
                {
                  id: uid("ver"),
                  label: "Initial generation",
                  summary: "Origyn generated the first version of your app.",
                  author: "system",
                  createdAt: now(),
                  snapshot: {
                    pages: structuredClone(doc.pages),
                    theme: structuredClone(doc.theme),
                    brandKit: structuredClone(doc.brandKit),
                  },
                },
              ],
              chat: [
                {
                  id: uid("msg"),
                  projectId,
                  role: "assistant",
                  kind: "message",
                  content:
                    "Your app is ready. Click any section in the preview, or tell me what to change.",
                  createdAt: now(),
                },
              ],
              logs: [
                { id: uid("log"), ts: now(), level: "success", message: "Project generated" },
              ],
            };
            return { docs: { ...s.docs, [projectId]: initial } };
          }),

        loadProject: (projectId) =>
          set((s) => {
            const doc = s.docs[projectId];
            const home = doc?.pages.find((p) => p.isHome) ?? doc?.pages[0];
            return {
              activeProjectId: projectId,
              currentPageId: home?.id ?? null,
              selectedNodeId: null,
              device: "desktop",
              zoom: 0.72,
            };
          }),

        select: (nodeId) => set({ selectedNodeId: nodeId }),
        setPage: (pageId) => set({ currentPageId: pageId, selectedNodeId: null }),
        setDevice: (device) =>
          set({
            device,
            zoom: device === "desktop" ? 0.72 : device === "tablet" ? 0.85 : 1,
          }),
        setZoom: (zoom) => set({ zoom: Math.min(1.5, Math.max(0.4, zoom)) }),

        updateNodeProps: (nodeId, patch) =>
          mutateDoc((doc) => ({
            ...doc,
            pages: doc.pages.map((pg) => ({
              ...pg,
              tree: pg.tree.map((n) =>
                n.id === nodeId ? { ...n, props: { ...n.props, ...patch } } : n
              ),
            })),
          })),

        updateNodeStyle: (nodeId, patch) =>
          mutateDoc((doc) => ({
            ...doc,
            pages: doc.pages.map((pg) => ({
              ...pg,
              tree: pg.tree.map((n) =>
                n.id === nodeId ? { ...n, style: { ...n.style, ...patch } } : n
              ),
            })),
          })),

        renameNode: (nodeId, name) =>
          mutateDoc((doc) => ({
            ...doc,
            pages: doc.pages.map((pg) => ({
              ...pg,
              tree: pg.tree.map((n) => (n.id === nodeId ? { ...n, name } : n)),
            })),
          })),

        addNode: (pageId, type, index) => {
          const node = createNode(type);
          mutateDoc((doc) => ({
            ...doc,
            pages: doc.pages.map((pg) => {
              if (pg.id !== pageId) return pg;
              const tree = [...pg.tree];
              tree.splice(index ?? tree.length, 0, node);
              return { ...pg, tree };
            }),
          }));
          set({ selectedNodeId: node.id });
          get().addLog("info", `Added ${node.name}`);
        },

        removeNode: (nodeId) => {
          mutateDoc((doc) => ({
            ...doc,
            pages: doc.pages.map((pg) => ({
              ...pg,
              tree: pg.tree.filter((n) => n.id !== nodeId),
            })),
          }));
          if (get().selectedNodeId === nodeId) set({ selectedNodeId: null });
        },

        moveNode: (nodeId, dir) =>
          mutateDoc((doc) => ({
            ...doc,
            pages: doc.pages.map((pg) => {
              const i = pg.tree.findIndex((n) => n.id === nodeId);
              if (i === -1) return pg;
              const j = i + dir;
              if (j < 0 || j >= pg.tree.length) return pg;
              const tree = [...pg.tree];
              [tree[i], tree[j]] = [tree[j], tree[i]];
              return { ...pg, tree };
            }),
          })),

        addPage: (name) => {
          const id = get().activeProjectId;
          if (!id) return;
          const page: Page = {
            id: uid("page"),
            projectId: id,
            name,
            path: `/${name.toLowerCase().replace(/\s+/g, "-")}`,
            order: get().docs[id].pages.length,
            isHome: false,
            tree: [createNode("navbar"), createNode("hero"), createNode("section")],
            createdAt: now(),
            updatedAt: now(),
          };
          mutateDoc((doc) => ({ ...doc, pages: [...doc.pages, page] }));
          set({ currentPageId: page.id });
        },

        setTheme: (patch) =>
          mutateDoc((doc) => ({ ...doc, theme: { ...doc.theme, ...patch } })),
        setBrandKit: (patch) =>
          mutateDoc((doc) => ({ ...doc, brandKit: { ...doc.brandKit, ...patch } })),

        checkpoint: (label, author = "user", summary = "") =>
          mutateDoc((doc) => ({
            ...doc,
            versions: [
              ...doc.versions,
              {
                id: uid("ver"),
                label,
                summary,
                author,
                createdAt: now(),
                snapshot: snapshot(doc),
              },
            ],
          })),

        applyAiPatch: (patch) => {
          const id = get().activeProjectId;
          if (!id) return;
          mutateDoc((doc) => {
            const next: ProjectDoc = {
              ...doc,
              pages: patch.pages ?? doc.pages,
              theme: patch.theme ? { ...doc.theme, ...patch.theme } : doc.theme,
              brandKit: patch.brandKit
                ? { ...doc.brandKit, ...patch.brandKit }
                : doc.brandKit,
            };
            const version: EditorVersion = {
              id: uid("ver"),
              label: patch.label,
              summary: patch.summary,
              author: patch.author ?? "ai",
              createdAt: now(),
              snapshot: snapshot(next),
            };
            return {
              ...next,
              versions: [...doc.versions, version],
              logs: [
                ...doc.logs,
                { id: uid("log"), ts: now(), level: "success", message: patch.summary },
              ],
              chat: patch.chat
                ? [
                    ...doc.chat,
                    {
                      id: uid("msg"),
                      projectId: id,
                      role: "assistant",
                      kind: "edit",
                      content: patch.chat,
                      diffSummary: patch.summary,
                      createdAt: now(),
                    },
                  ]
                : doc.chat,
            };
          });
        },

        undo: () =>
          mutateDoc((doc) => {
            if (doc.versions.length <= 1) return doc;
            const versions = doc.versions.slice(0, -1);
            const prev = versions[versions.length - 1];
            return {
              ...doc,
              versions,
              pages: structuredClone(prev.snapshot.pages),
              theme: structuredClone(prev.snapshot.theme),
              brandKit: structuredClone(prev.snapshot.brandKit),
              logs: [
                ...doc.logs,
                { id: uid("log"), ts: now(), level: "info", message: "Undid last change" },
              ],
            };
          }),

        restoreVersion: (versionId) =>
          mutateDoc((doc) => {
            const v = doc.versions.find((x) => x.id === versionId);
            if (!v) return doc;
            return {
              ...doc,
              pages: structuredClone(v.snapshot.pages),
              theme: structuredClone(v.snapshot.theme),
              brandKit: structuredClone(v.snapshot.brandKit),
              versions: [
                ...doc.versions,
                {
                  id: uid("ver"),
                  label: `Restored: ${v.label}`,
                  summary: `Rolled back to "${v.label}".`,
                  author: "user",
                  createdAt: now(),
                  snapshot: snapshot({ ...doc, pages: v.snapshot.pages, theme: v.snapshot.theme, brandKit: v.snapshot.brandKit }),
                },
              ],
              logs: [
                ...doc.logs,
                { id: uid("log"), ts: now(), level: "info", message: `Restored "${v.label}"` },
              ],
            };
          }),

        addChat: (msg) => {
          const id = get().activeProjectId;
          if (!id) return;
          mutateDoc((doc) => ({
            ...doc,
            chat: [
              ...doc.chat,
              { ...msg, id: uid("msg"), projectId: id, createdAt: now() },
            ],
          }));
        },

        addLog: (level, message) =>
          mutateDoc((doc) => ({
            ...doc,
            logs: [...doc.logs, { id: uid("log"), ts: now(), level, message }],
          })),

        setReadiness: (report) =>
          mutateDoc((doc) => ({ ...doc, readiness: report })),

        clearDoc: (projectId) =>
          set((s) => {
            const next = { ...s.docs };
            delete next[projectId];
            return { docs: next };
          }),

        reset: () =>
          set({
            docs: {},
            activeProjectId: null,
            currentPageId: null,
            selectedNodeId: null,
          }),
      };
    },
    {
      name: "origyn-editor",
      storage: createJSONStorage(() => origynStorage()),
      partialize: (s) => ({ docs: s.docs }),
    }
  )
);
