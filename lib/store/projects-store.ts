import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Project } from "@/lib/types";
import { sampleProjects } from "@/lib/data/sample-projects";
import { origynStorage } from "@/lib/store/supabase-storage";

interface ProjectsState {
  projects: Project[];
  seeded: boolean;
  /** Populate demo projects once, on first run. */
  seedIfEmpty: () => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  clearAll: () => void;
  reset: () => void;
  getProject: (id: string) => Project | undefined;
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: [],
      seeded: false,
      seedIfEmpty: () => {
        if (!get().seeded && get().projects.length === 0) {
          set({ projects: sampleProjects(), seeded: true });
        }
      },
      addProject: (project) =>
        set((s) => ({ projects: [project, ...s.projects] })),
      updateProject: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? { ...p, ...patch, updatedAt: new Date().toISOString() }
              : p
          ),
        })),
      deleteProject: (id) =>
        set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),
      clearAll: () => set({ projects: [], seeded: true }),
      reset: () => set({ projects: [], seeded: false }),
      getProject: (id) => get().projects.find((p) => p.id === id),
    }),
    {
      name: "origyn-projects",
      storage: createJSONStorage(() => origynStorage()),
    }
  )
);
