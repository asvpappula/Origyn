import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ProjectGoal } from "@/lib/types";

/**
 * Per-step onboarding progress, persisted to localStorage so a reload (or a
 * user who wanders off mid-flow) restores their exact position AND every answer
 * they've given. This is local UX state only — the canonical founder profile is
 * still written to the real user via auth-store.completeOnboarding + Supabase
 * auth.updateUser metadata on the final step. Nothing here is security-sensitive
 * and, importantly, NO AI keys/secrets are ever stored here (keys live in the
 * secure /ai-providers flow, encrypted server-side).
 */

/** Current product stage of what the founder is building. */
export type FounderStage = "idea" | "prototype" | "mvp" | "launched";

/**
 * The ordered stages of the premium onboarding flow. Index into this is the
 * persisted `step`. Keep in sync with the rendered stages in onboarding-flow.
 */
export const ONBOARDING_STEPS = [
  "welcome",
  "profile",
  "stack",
  "ai",
  "connectors",
  "project",
] as const;

export type OnboardingStepId = (typeof ONBOARDING_STEPS)[number];

export const ONBOARDING_TOTAL = ONBOARDING_STEPS.length;

export interface OnboardingAnswers {
  /** Step 2 — what they're building (free text). */
  building: string;
  /** Step 2 — who it's for (free text). */
  audience: string;
  /** Step 2 — current stage. */
  stage: FounderStage | null;
  /** Step 2 — goal (reuses the canonical ProjectGoal union). */
  goal: ProjectGoal | null;
  /** Step 3 — golden-stack layers the founder is interested in (ids from the
   *  stack checklist). Interest only — nothing is provisioned here. */
  stackInterest: string[];
  /** Step 4 — AI providers the founder is interested in (AiProviderId). No keys
   *  are collected here; keys belong to the secure /ai-providers flow. */
  aiInterest: string[];
  /** Step 5 — connectors the founder plans to use (connector ids). Interest
   *  only — real connection happens in /connectors. */
  connectorInterest: string[];
  /** Step 6 — the first project's idea. */
  projectIdea: string;
}

const EMPTY_ANSWERS: OnboardingAnswers = {
  building: "",
  audience: "",
  stage: null,
  goal: null,
  stackInterest: [],
  aiInterest: [],
  connectorInterest: [],
  projectIdea: "",
};

interface OnboardingState {
  /** Index into ONBOARDING_STEPS — restores the exact position on reload. */
  step: number;
  /** Every answer collected so far. */
  answers: OnboardingAnswers;
  /** Flipped true once the flow finishes (used to avoid re-restoring stale
   *  progress after a completed run). */
  completed: boolean;
  setStep: (step: number) => void;
  next: () => void;
  back: () => void;
  /** Merge a partial answers patch (the flow calls this on every change). */
  patch: (patch: Partial<OnboardingAnswers>) => void;
  /** Toggle membership of an id in one of the multi-select interest arrays. */
  toggleInterest: (
    key: "stackInterest" | "aiInterest" | "connectorInterest",
    id: string
  ) => void;
  /** Mark finished — keep answers around but flag completion. */
  finish: () => void;
  /** Wipe everything (e.g. on sign-out or a fresh start). */
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      step: 0,
      answers: { ...EMPTY_ANSWERS },
      completed: false,
      setStep: (step) =>
        set({ step: Math.min(Math.max(0, step), ONBOARDING_TOTAL - 1) }),
      next: () =>
        set((s) => ({ step: Math.min(s.step + 1, ONBOARDING_TOTAL - 1) })),
      back: () => set((s) => ({ step: Math.max(0, s.step - 1) })),
      patch: (patch) =>
        set((s) => ({ answers: { ...s.answers, ...patch } })),
      toggleInterest: (key, id) =>
        set((s) => {
          const current = s.answers[key];
          const nextArr = current.includes(id)
            ? current.filter((x) => x !== id)
            : [...current, id];
          return { answers: { ...s.answers, [key]: nextArr } };
        }),
      finish: () => set({ completed: true }),
      reset: () =>
        set({ step: 0, answers: { ...EMPTY_ANSWERS }, completed: false }),
    }),
    {
      name: "origyn-onboarding",
      storage: createJSONStorage(() => localStorage),
      // Persist position + answers + completion so reloads restore exactly.
      partialize: (s) => ({
        step: s.step,
        answers: s.answers,
        completed: s.completed,
      }),
    }
  )
);
