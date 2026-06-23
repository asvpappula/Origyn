import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * Workspace mode. Founder mode keeps the surface outcome-focused (projects,
 * launch readiness, connectors); Builder mode adds the technical surfaces
 * (editor entry, AI providers). Persisted locally so the choice sticks.
 */
export type WorkMode = "founder" | "builder";

interface PreferencesState {
  mode: WorkMode;
  setMode: (mode: WorkMode) => void;
  toggleMode: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      mode: "founder",
      setMode: (mode) => set({ mode }),
      toggleMode: () =>
        set((s) => ({ mode: s.mode === "founder" ? "builder" : "founder" })),
    }),
    {
      name: "origyn-prefs",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
