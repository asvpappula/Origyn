"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Lightbulb,
  Wrench,
  Code2,
  Rocket,
  FlaskConical,
  Briefcase,
  GraduationCap,
  Building2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Check,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AmbientBackground } from "@/components/visual/ambient-background";
import { OptionCard } from "@/components/onboarding/option-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { transitions } from "@/lib/motion";
import { useAuthStore } from "@/lib/store/auth-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ExperienceLevel, ProjectGoal } from "@/lib/types";

const experienceOptions: {
  id: ExperienceLevel;
  label: string;
  description: string;
  icon: typeof Lightbulb;
}[] = [
  { id: "non_technical", label: "Non-technical", description: "I have ideas, not code.", icon: Lightbulb },
  { id: "some_technical", label: "Some technical", description: "I can tinker and read code.", icon: Wrench },
  { id: "developer", label: "Developer", description: "I write code daily.", icon: Code2 },
];

const goalOptions: {
  id: ProjectGoal;
  label: string;
  description: string;
  icon: typeof Rocket;
}[] = [
  { id: "launch_startup", label: "Launch a startup", description: "Take an idea to paying customers.", icon: Rocket },
  { id: "validate_idea", label: "Validate an idea", description: "Test demand before going all in.", icon: FlaskConical },
  { id: "internal_tool", label: "Internal tool", description: "Something my team will use.", icon: Building2 },
  { id: "client_work", label: "Client work", description: "Ship for someone else, fast.", icon: Briefcase },
  { id: "learning", label: "Learning / for fun", description: "Explore and level up.", icon: GraduationCap },
];

const TOTAL = 3;

export function OnboardingFlow() {
  const router = useRouter();
  const hydrated = useHydrated();
  const authReady = useAuthStore((s) => s.authReady);
  const user = useAuthStore((s) => s.user);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const ready = hydrated && authReady;

  const [step, setStep] = React.useState(0);
  const [building, setBuilding] = React.useState("");
  const [experience, setExperience] = React.useState<ExperienceLevel | null>(null);
  const [goal, setGoal] = React.useState<ProjectGoal | null>(null);
  const [finishing, setFinishing] = React.useState(false);

  // Mock-auth guard: no session → back to sign-up. (Real auth is server-side later.)
  React.useEffect(() => {
    if (ready && !user) router.replace("/sign-up");
  }, [ready, user, router]);

  const canNext =
    step === 0 ? building.trim().length > 3 : step === 1 ? !!experience : !!goal;

  const finish = async () => {
    setFinishing(true);
    await new Promise((r) => setTimeout(r, 1500));
    // Persist the founder profile to the real user (so it survives across devices).
    if (isSupabaseConfigured()) {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        await createClient().auth.updateUser({
          data: {
            building,
            experience_level: experience ?? undefined,
            goal: goal ?? undefined,
          },
        });
      } catch {
        // non-fatal — keep going
      }
    }
    completeOnboarding({
      building,
      experienceLevel: experience ?? undefined,
      goal: goal ?? undefined,
    });
    router.push("/dashboard");
  };

  const next = () => (step === TOTAL - 1 ? finish() : setStep((s) => s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  if (!ready) return null;

  if (finishing) {
    return (
      <div className="relative grid min-h-dvh place-items-center overflow-hidden p-6">
        <AmbientBackground />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative text-center"
        >
          <div className="relative mx-auto mb-6 grid size-16 place-items-center">
            <motion.span
              className="absolute inset-0 rounded-2xl border border-origin/40"
              animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            />
            <div className="grid size-16 place-items-center rounded-2xl border border-origin/40 bg-origin/10 text-origin">
              <Loader2 className="size-7 animate-spin" />
            </div>
          </div>
          <h2 className="text-xl font-semibold text-foreground">
            Personalizing your workspace
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tuning Origyn to how you build…
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden p-6">
      <AmbientBackground />
      <div className="relative w-full max-w-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo className="mb-6" />
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Step {step + 1} of {TOTAL}
          </p>
          <Progress value={((step + 1) / TOTAL) * 100} className="mt-3 w-48" />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-elevated sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={transitions.smooth}
            >
              {step === 0 && (
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-foreground">
                    {user?.name ? `Hi ${user.name.split(" ")[0]}, ` : ""}what are
                    you building?
                  </h1>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    A sentence is plenty — Origyn will sharpen it later.
                  </p>
                  <Textarea
                    autoFocus
                    value={building}
                    onChange={(e) => setBuilding(e.target.value)}
                    placeholder="e.g. A booking app for independent yoga studios with deposits and waitlists."
                    className="mt-5 min-h-[120px]"
                  />
                </div>
              )}

              {step === 1 && (
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-foreground">
                    How technical are you?
                  </h1>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    This tunes how much Origyn explains as you build.
                  </p>
                  <div className="mt-5 space-y-3">
                    {experienceOptions.map((o) => (
                      <OptionCard
                        key={o.id}
                        icon={o.icon}
                        label={o.label}
                        description={o.description}
                        selected={experience === o.id}
                        onClick={() => setExperience(o.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-foreground">
                    What&apos;s the goal?
                  </h1>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    We&apos;ll shape suggestions around what success looks like.
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {goalOptions.map((o) => (
                      <OptionCard
                        key={o.id}
                        icon={o.icon}
                        label={o.label}
                        description={o.description}
                        selected={goal === o.id}
                        onClick={() => setGoal(o.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={back}
              disabled={step === 0}
              className={step === 0 ? "invisible" : ""}
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
            <Button onClick={next} disabled={!canNext} size="lg">
              {step === TOTAL - 1 ? (
                <>
                  Enter Origyn
                  <Check className="size-4" />
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
