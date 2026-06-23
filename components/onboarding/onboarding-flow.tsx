"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Rocket,
  FlaskConical,
  Briefcase,
  GraduationCap,
  Building2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Lightbulb,
  Hammer,
  Boxes,
  PartyPopper,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AmbientBackground } from "@/components/visual/ambient-background";
import {
  OptionCard,
  StepHeading,
  StackStep,
  AiStep,
  ConnectorsStep,
} from "@/components/onboarding/option-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { transitions } from "@/lib/motion";
import { cn, slugify, uid } from "@/lib/utils";
import { useAuthStore } from "@/lib/store/auth-store";
import { useProjectsStore } from "@/lib/store/projects-store";
import { useEditorStore } from "@/lib/store/editor-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { CONNECTORS } from "@/lib/integrations/registry";
import { scaffoldProject } from "@/lib/generate/scaffold";
import {
  useOnboardingStore,
  ONBOARDING_TOTAL,
  type FounderStage,
} from "@/lib/store/onboarding-store";
import type {
  ProjectGoal,
  ConnectorStatus,
  ConnectorType,
  Project,
} from "@/lib/types";

/* ── Static option metadata ──────────────────────────────────────────────── */

const stageOptions: { id: FounderStage; label: string; description: string; icon: LucideIcon }[] = [
  { id: "idea", label: "Just an idea", description: "It's in my head (or a notes app).", icon: Lightbulb },
  { id: "prototype", label: "Prototype", description: "Something rough exists.", icon: Hammer },
  { id: "mvp", label: "MVP", description: "Early users are trying it.", icon: Boxes },
  { id: "launched", label: "Launched", description: "It's live and growing.", icon: PartyPopper },
];

const goalOptions: { id: ProjectGoal; label: string; description: string; icon: LucideIcon }[] = [
  { id: "launch_startup", label: "Launch a startup", description: "Idea to paying customers.", icon: Rocket },
  { id: "validate_idea", label: "Validate an idea", description: "Test demand before going all in.", icon: FlaskConical },
  { id: "internal_tool", label: "Internal tool", description: "Something my team will use.", icon: Building2 },
  { id: "client_work", label: "Client work", description: "Ship for someone else, fast.", icon: Briefcase },
  { id: "learning", label: "Learning / for fun", description: "Explore and level up.", icon: GraduationCap },
];

const STEP_LABELS = ["Welcome", "Profile", "Stack", "AI", "Connectors", "Project"];

/* ── Flow ────────────────────────────────────────────────────────────────── */

export function OnboardingFlow() {
  const router = useRouter();
  const hydrated = useHydrated();
  const authReady = useAuthStore((s) => s.authReady);
  const user = useAuthStore((s) => s.user);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const addProject = useProjectsStore((s) => s.addProject);
  const createDoc = useEditorStore((s) => s.createDoc);
  const ready = hydrated && authReady;

  // Persisted progress — the source of truth for position AND answers, so a
  // reload restores the exact step the user was on with everything they typed.
  const step = useOnboardingStore((s) => s.step);
  const answers = useOnboardingStore((s) => s.answers);
  const setStep = useOnboardingStore((s) => s.setStep);
  const nextStep = useOnboardingStore((s) => s.next);
  const backStep = useOnboardingStore((s) => s.back);
  const patch = useOnboardingStore((s) => s.patch);
  const toggleInterest = useOnboardingStore((s) => s.toggleInterest);
  const finishStore = useOnboardingStore((s) => s.finish);

  const [finishing, setFinishing] = React.useState(false);

  // Mock-auth guard: no session → back to sign-up. (Real auth is server-side later.)
  React.useEffect(() => {
    if (ready && !user) router.replace("/sign-up");
  }, [ready, user, router]);

  // Guard against a persisted step that is out of range (e.g. after a flow
  // resize). Clamp once on mount.
  React.useEffect(() => {
    if (step > ONBOARDING_TOTAL - 1) setStep(ONBOARDING_TOTAL - 1);
  }, [step, setStep]);

  const canNext = (() => {
    switch (step) {
      case 0:
        return true; // welcome
      case 1:
        return answers.building.trim().length > 3 && !!answers.stage && !!answers.goal;
      case 2:
        return true; // stack is informational
      case 3:
        return true; // AI is skippable
      case 4:
        return true; // connectors informational
      case 5:
        return answers.projectIdea.trim().length > 5;
      default:
        return true;
    }
  })();

  const finish = async () => {
    setFinishing(true);
    const idea = answers.projectIdea.trim();

    // Persist the founder profile to the real user (survives across devices).
    if (isSupabaseConfigured()) {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        await createClient().auth.updateUser({
          data: {
            building: answers.building,
            audience: answers.audience,
            stage: answers.stage ?? undefined,
            goal: answers.goal ?? undefined,
          },
        });
      } catch {
        // non-fatal — keep going even if Supabase is unconfigured/unreachable
      }
    }

    // Mark onboarded locally (mirrors today's behavior).
    completeOnboarding({
      building: answers.building,
      goal: answers.goal ?? undefined,
    });

    // Create + scaffold the first project, exactly like /new does, then land
    // the user on /dashboard so the product tour runs immediately. A short beat
    // lets the "creating" state show.
    const projectId = uid("proj");
    const finalName = suggestName(idea);
    // Pre-seed the connectors the founder expressed interest in as honest
    // not_connected — real connection still happens in /connectors. Only ids
    // that are canonical ConnectorTypes are recorded (registry has a few extra
    // coming-soon services that aren't part of the project model yet).
    const connectors = CONNECTORS.filter(
      (c) =>
        answers.connectorInterest.includes(c.id) && isConnectorType(c.id)
    ).map((c) => ({
      type: c.id as ConnectorType,
      status: "not_connected" as ConnectorStatus,
      label: c.name,
    }));

    const project: Project = {
      id: projectId,
      userId: user?.id ?? "demo",
      name: finalName,
      slug: slugify(finalName),
      idea,
      status: "draft",
      connectors,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addProject(project);
    const scaffold = scaffoldProject(projectId, { name: finalName });
    createDoc(projectId, scaffold);

    finishStore();
    await new Promise((r) => setTimeout(r, 900));
    // Land on the dashboard (not the editor) so the first-run product tour fires.
    router.push("/dashboard");
  };

  const next = () => (step === ONBOARDING_TOTAL - 1 ? finish() : nextStep());
  const back = () => backStep();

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
              <Sparkles className="size-7" />
            </div>
          </div>
          <h2 className="text-xl font-semibold text-foreground">
            Scaffolding your first project
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Building a starter locally and taking you to your dashboard…
          </p>
        </motion.div>
      </div>
    );
  }

  const isWide = step === 5 || step === 2 || step === 4;

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden p-6">
      <AmbientBackground />
      <div className={cn("relative w-full", isWide ? "max-w-2xl" : "max-w-xl")}>
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo className="mb-6" />
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Step {step + 1} of {ONBOARDING_TOTAL} · {STEP_LABELS[step]}
          </p>
          <Progress value={((step + 1) / ONBOARDING_TOTAL) * 100} className="mt-3 w-56" />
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
              {step === 0 && <WelcomeStep name={user?.name} />}
              {step === 1 && (
                <ProfileStep answers={answers} patch={patch} />
              )}
              {step === 2 && (
                <StackStep
                  selected={answers.stackInterest}
                  toggle={(id) => toggleInterest("stackInterest", id)}
                />
              )}
              {step === 3 && (
                <AiStep
                  selected={answers.aiInterest}
                  toggle={(id) => toggleInterest("aiInterest", id)}
                />
              )}
              {step === 4 && (
                <ConnectorsStep
                  selected={answers.connectorInterest}
                  toggle={(id) => toggleInterest("connectorInterest", id)}
                />
              )}
              {step === 5 && (
                <ProjectStep
                  value={answers.projectIdea}
                  onChange={(v) => patch({ projectIdea: v })}
                />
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
              {step === ONBOARDING_TOTAL - 1 ? (
                <>
                  Create my first project
                  <Sparkles className="size-4" />
                </>
              ) : step === 0 ? (
                <>
                  Start setup
                  <ArrowRight className="size-4" />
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

        {/* Progress is saved automatically — reassure the user it's safe to leave. */}
        {step > 0 && (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Progress saves as you go — you can close this and pick up right here.
          </p>
        )}
      </div>
    </div>
  );
}

/* ── Steps (Stack/AI/Connectors live in option-card.tsx to keep this < 500) ── */

function WelcomeStep({ name }: { name?: string }) {
  const first = name?.split(" ")[0];
  return (
    <div className="text-center">
      <div className="relative mx-auto mb-6 grid size-16 place-items-center">
        <motion.span
          className="absolute inset-0 rounded-2xl border border-origin/40"
          animate={{ scale: [1, 1.22, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity }}
        />
        <div className="grid size-16 place-items-center rounded-2xl border border-origin/40 bg-origin/10 text-origin">
          <Sparkles className="size-7" />
        </div>
      </div>
      <Badge variant="origin" className="mb-4">
        {first ? `Welcome, ${first}` : "Welcome to Origyn"}
      </Badge>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">
        Welcome to <span className="text-origin">Origyn</span>
      </h1>
      <p className="mx-auto mt-3 max-w-md text-balance text-base text-muted-foreground">
        Turn your idea into a production-ready SaaS — designed, built, and verified.
      </p>
    </div>
  );
}

function ProfileStep({
  answers,
  patch,
}: {
  answers: { building: string; audience: string; stage: FounderStage | null; goal: ProjectGoal | null };
  patch: (p: Partial<{ building: string; audience: string; stage: FounderStage | null; goal: ProjectGoal | null }>) => void;
}) {
  return (
    <div className="space-y-5">
      <StepHeading
        title="Tell us what you're building"
        subtitle="A sentence is plenty — Origyn will sharpen it later."
      />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">
          What are you building?
        </label>
        <Textarea
          autoFocus
          value={answers.building}
          onChange={(e) => patch({ building: e.target.value })}
          placeholder="e.g. A booking app for independent yoga studios with deposits and waitlists."
          className="min-h-[96px]"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">
          Who is it for? <span className="text-muted-foreground">(optional)</span>
        </label>
        <Input
          value={answers.audience}
          onChange={(e) => patch({ audience: e.target.value })}
          placeholder="e.g. Independent studio owners who hate spreadsheets."
        />
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">Where are you now?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {stageOptions.map((o) => (
            <OptionCard
              key={o.id}
              icon={o.icon}
              label={o.label}
              description={o.description}
              selected={answers.stage === o.id}
              onClick={() => patch({ stage: o.id })}
            />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">What&apos;s the goal?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {goalOptions.map((o) => (
            <OptionCard
              key={o.id}
              icon={o.icon}
              label={o.label}
              description={o.description}
              selected={answers.goal === o.id}
              onClick={() => patch({ goal: o.id })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectStep({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-5">
      <StepHeading
        title="Let's start your first project"
        subtitle="Describe the app you want to build. We'll scaffold a starter and drop you straight into the editor."
      />
      <Textarea
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. A subscription service that ships specialty coffee tuned to each member's taste."
        className="min-h-[120px]"
      />
      <Alert variant="info">
        <Sparkles />
        <AlertDescription>
          You can refine everything — name, plan, pages, and style — once
          you&apos;re in the editor.
        </AlertDescription>
      </Alert>
    </div>
  );
}

/** Canonical connector types the project model understands (lib/types.ts). */
const CONNECTOR_TYPES: ConnectorType[] = [
  "github",
  "vercel",
  "supabase",
  "postgres",
  "stripe",
  "resend",
  "clerk",
  "openai",
  "anthropic",
  "analytics",
  "storage",
];

function isConnectorType(id: string): id is ConnectorType {
  return (CONNECTOR_TYPES as string[]).includes(id);
}

function suggestName(idea: string): string {
  const word = idea
    .trim()
    .split(/\s+/)
    .find((w) => w.length > 3 && /^[a-zA-Z]+$/.test(w));
  return word ? word.charAt(0).toUpperCase() + word.slice(1) : "Untitled";
}
