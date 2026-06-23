import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * Product-tour completion state. Persisted locally so the tour never re-runs on
 * refresh once finished; the ProductTour component also mirrors completion into
 * Supabase user metadata (best-effort) so it follows the account across devices.
 * `setCompleted` is what auth-sync calls when it reads the metadata on sign-in.
 */
interface TourState {
  /** True once the user finished or skipped the tour. */
  tourCompleted: boolean;
  completeTour: () => void;
  /** Reset so the tour runs again (Settings / Help → "Restart product tour"). */
  restartTour: () => void;
  /** Hydrate from the live session (Supabase user_metadata.tour_completed). */
  setCompleted: (v: boolean) => void;
}

export const useTourStore = create<TourState>()(
  persist(
    (set) => ({
      tourCompleted: false,
      completeTour: () => set({ tourCompleted: true }),
      restartTour: () => set({ tourCompleted: false }),
      setCompleted: (v) => set({ tourCompleted: v }),
    }),
    {
      name: "origyn-tour",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
