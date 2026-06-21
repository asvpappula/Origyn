import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { UserProfile } from "@/lib/types";
import { uid } from "@/lib/utils";

/**
 * MOCK auth for the editor experience. It is client-only and is NOT security.
 * TODO(security): replace with Supabase Auth or Clerk. Never trust this session
 * to gate real private data — that must be verified server-side. There is no
 * private user data behind it yet, which is why a mock is acceptable for now.
 */
interface AuthState {
  user: UserProfile | null;
  onboarded: boolean;
  signIn: (email: string, name?: string) => void;
  signUp: (email: string, name?: string) => void;
  completeOnboarding: (data: Partial<UserProfile>) => void;
  signOut: () => void;
  /** Mirror the real Supabase session into the store (auth-sync calls this). */
  setUser: (user: UserProfile | null) => void;
  /** False until the first real session check completes (prevents a redirect race). */
  authReady: boolean;
  setAuthReady: (ready: boolean) => void;
  /** False until the user's data has been loaded from the database. */
  dataReady: boolean;
  setDataReady: (ready: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      onboarded: false,
      signIn: (email, name) =>
        set({
          user: {
            id: uid("user"),
            email,
            name,
            createdAt: new Date().toISOString(),
          },
        }),
      signUp: (email, name) =>
        set({
          onboarded: false,
          user: {
            id: uid("user"),
            email,
            name,
            createdAt: new Date().toISOString(),
          },
        }),
      completeOnboarding: (data) =>
        set((s) => ({
          onboarded: true,
          user: s.user ? { ...s.user, ...data } : s.user,
        })),
      signOut: () => set({ user: null, onboarded: false }),
      setUser: (user) => set({ user }),
      authReady: false,
      setAuthReady: (authReady) => set({ authReady }),
      dataReady: false,
      setDataReady: (dataReady) => set({ dataReady }),
    }),
    {
      name: "origyn-auth",
      storage: createJSONStorage(() => localStorage),
      // Identity comes from the live session (auth-sync), not localStorage —
      // only persist the local onboarding flag.
      partialize: (s) => ({ onboarded: s.onboarded }),
    }
  )
);
