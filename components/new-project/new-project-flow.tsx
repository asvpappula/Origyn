"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Loader2,
  Check,
  Wand2,
  Users,
  Layers,
  Database,
  DollarSign,
  RefreshCw,
  FlaskConical,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { OptionCard } from "@/components/onboarding/option-card";
import { ScoreRing } from "@/components/visual/score-ring";
import { APP_TYPES } from "@/lib/data/app-types";
import { STYLE_PACKS } from "@/lib/data/style-packs";
import { STACK, goldenStack } from "@/lib/data/stacks";
import { CONNECTORS } from "@/lib/data/connectors";
import { requestPlanResult, OutOfCreditsError } from "@/lib/ai/client";
import { generatePlan } from "@/lib/ai/plan";
import { scaffoldProject } from "@/lib/generate/scaffold";
import { useProjectsStore } from "@/lib/store/projects-store";
import { useEditorStore } from "@/lib/store/editor-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { transitions } from "@/lib/motion";
import { cn, slugify, uid } from "@/lib/utils";
import type {
  AppType,
  StylePackId,
  ProjectPlan,
  ConnectorStatus,
  Project,
} from "@/lib/types";

const STEPS = ["Idea", "Plan", "App type", "Stack", "Connectors", "Style", "Review"];

export function NewProjectFlow() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const addProject = useProjectsStore((s) => s.addProject);
  const createDoc = useEditorStore((s) => s.createDoc);

  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState("");
  const [idea, setIdea] = React.useState("");
  const [appType, setAppType] = React.useState<AppType | undefined>();
  const [plan, setPlan] = React.useState<ProjectPlan | null>(null);
  // Whether the current plan is the deterministic local preview (no AI provider
  // connected) rather than real model output. Surfaced honestly in the UI.
  const [planSimulated, setPlanSimulated] = React.useState(false);
  const [loadingPlan, setLoadingPlan] = React.useState(false);
  const [included, setIncluded] = React.useState<Record<string, boolean>>({});
  const [stack, setStack] = React.useState<Record<string, string>>(goldenStack());
  const [stylePackId, setStylePackId] = React.useState<StylePackId>("origyn_original");
  // Nothing is "connected" until the real connectors flow verifies it. The
  // wizard only records which services this project plans to use; required
  // services are pre-checked as planned.
  const [planned, setPlanned] = React.useState<Record<string, boolean>>(
    () => Object.fromEntries(CONNECTORS.map((c) => [c.type, c.required]))
  );
  const [generating, setGenerating] = React.useState(false);

  // Enhance the idea when arriving at the Plan step.
  React.useEffect(() => {
    if (step === 1 && !plan && !loadingPlan && idea.trim().length > 3) {
      setLoadingPlan(true);
      requestPlanResult(idea, appType)
        .then(({ plan: p, simulated }) => {
          setPlan(p);
          setPlanSimulated(simulated);
          setIncluded(Object.fromEntries(p.features.map((f) => [f.title, f.included])));
          if (!name) setName(suggestName(idea));
        })
        .catch((e) => {
          if (e instanceof OutOfCreditsError) {
            toast.error("You're out of AI credits", {
              description: "Generated a basic plan instead — upgrade for AI planning.",
            });
            const p = generatePlan(idea, appType);
            setPlan(p);
            setPlanSimulated(true);
            setIncluded(Object.fromEntries(p.features.map((f) => [f.title, f.included])));
            if (!name) setName(suggestName(idea));
          }
        })
        .finally(() => setLoadingPlan(false));
    }
  }, [step, plan, loadingPlan, idea, appType, name]);

  const canNext = (() => {
    if (step === 0) return idea.trim().length > 5;
    if (step === 1) return !!plan && !loadingPlan;
    if (step === 2) return !!appType;
    if (step === 5) return !!stylePackId;
    return true;
  })();

  const next = () => (step === STEPS.length - 1 ? generate() : setStep((s) => s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  // Connecting a service requires the real connectors flow (OAuth / verified
  // API keys). The wizard never fakes a live connection — it sends you there.
  const connect = () => {
    router.push("/integrations");
  };

  const generate = async () => {
    setGenerating(true);
    const projectId = uid("proj");
    const finalName = name.trim() || suggestName(idea);
    const finalPlan: ProjectPlan | undefined = plan
      ? { ...plan, features: plan.features.map((f) => ({ ...f, included: included[f.title] ?? f.included })) }
      : undefined;
    // Planned connectors are recorded as not_connected — the real connectors
    // flow is what marks them connected/verified. Readiness stays honest.
    const connectors = CONNECTORS.filter((c) => planned[c.type]).map(
      (c) => ({ type: c.type, status: "not_connected" as ConnectorStatus, label: c.label })
    );
    const project: Project = {
      id: projectId,
      userId: user?.id ?? "demo",
      name: finalName,
      slug: slugify(finalName),
      idea,
      appType,
      stylePackId,
      status: "ready",
      plan: finalPlan,
      connectors,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addProject(project);
    const scaffold = scaffoldProject(projectId, { name: finalName, appType, stylePackId, plan: finalPlan });
    createDoc(projectId, scaffold);
    router.push(`/project/${projectId}/editor`);
  };

  if (generating) return <GeneratingScreen name={name || "your app"} />;

  return (
    <div className="container max-w-3xl py-8">
      {/* stepper */}
      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Step {step + 1} of {STEPS.length} · {STEPS[step]}
          </p>
          <span className="text-xs text-muted-foreground">New project</span>
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={transitions.smooth}
        >
          {step === 0 && (
            <StepShell title="What's the idea?" subtitle="One sentence is enough. Origyn will sharpen it next.">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Project name</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Brewline" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Business idea</label>
                  <Textarea
                    autoFocus
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="e.g. A subscription service that ships specialty coffee tuned to each member's taste."
                    className="min-h-[120px]"
                  />
                </div>
              </div>
            </StepShell>
          )}

          {step === 1 && (
            <StepShell title="Your sharpened plan" subtitle="Origyn improved the idea and scoped an MVP. Toggle what's in.">
              {loadingPlan || !plan ? (
                <PlanLoading />
              ) : (
                <PlanView
                  plan={plan}
                  simulated={planSimulated}
                  included={included}
                  setIncluded={setIncluded}
                  onRegenerate={() => { setPlan(null); setPlanSimulated(false); }}
                />
              )}
            </StepShell>
          )}

          {step === 2 && (
            <StepShell title="What kind of app?" subtitle="This shapes the pages and structure we generate.">
              <div className="grid gap-3 sm:grid-cols-2">
                {APP_TYPES.map((a) => (
                  <OptionCard
                    key={a.id}
                    icon={a.icon}
                    label={a.label}
                    description={a.description}
                    selected={appType === a.id}
                    onClick={() => setAppType(a.id)}
                  />
                ))}
              </div>
            </StepShell>
          )}

          {step === 3 && (
            <StepShell title="Choose your stack" subtitle="The golden stack is pre-selected and hardened. Swap any layer.">
              <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={() => setStack(goldenStack())}>
                  <RefreshCw className="size-3.5" /> Reset to golden
                </Button>
              </div>
              <div className="mt-2 space-y-4">
                {STACK.map((cat) => (
                  <div key={cat.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm font-medium text-foreground">{cat.label}</span>
                    <div className="flex flex-wrap gap-2">
                      {cat.options.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => setStack((s) => ({ ...s, [cat.id]: o.id }))}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            stack[cat.id] === o.id
                              ? "border-origin bg-origin/10 text-foreground"
                              : "border-border bg-card text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {o.label}
                          {o.recommended && (
                            <span className="text-[10px] uppercase tracking-wide text-origin">★</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </StepShell>
          )}

          {step === 4 && (
            <StepShell title="Plan your services" subtitle="Pick the services this app will use. You connect them for real in Integrations.">
              <div className="grid gap-3 sm:grid-cols-2">
                {CONNECTORS.map((c) => {
                  const Icon = c.icon;
                  const on = planned[c.type];
                  return (
                    <button
                      type="button"
                      key={c.type}
                      onClick={() => setPlanned((s) => ({ ...s, [c.type]: !s[c.type] }))}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        on ? "border-origin/50 bg-origin/5" : "border-border bg-card hover:border-origin/30"
                      )}
                    >
                      <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-foreground">
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-medium text-foreground">{c.label}</p>
                          {c.required && <Badge variant="muted" className="px-1.5 py-0">Required</Badge>}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">{c.description}</p>
                      </div>
                      <span
                        className={cn(
                          "grid size-5 shrink-0 place-items-center rounded-full border",
                          on ? "border-origin bg-origin text-origin-foreground" : "border-border"
                        )}
                      >
                        {on && <Check className="size-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  Selecting a service here only notes it in your plan — nothing is connected yet.
                </p>
                <Button variant="outline" size="sm" onClick={connect}>
                  Open Integrations <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </StepShell>
          )}

          {step === 5 && (
            <StepShell title="Pick a visual style" subtitle="Set the starting aesthetic. You can restyle anytime in the editor.">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {STYLE_PACKS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStylePackId(s.id)}
                    className={cn(
                      "group overflow-hidden rounded-xl border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      stylePackId === s.id
                        ? "border-origin shadow-glow"
                        : "border-border hover:border-origin/40"
                    )}
                  >
                    <div className="relative h-24 p-3" style={{ background: s.preview.bg }}>
                      <div className="flex gap-1.5">
                        <span className="h-2 w-10 rounded-full" style={{ background: s.preview.accent }} />
                        <span className="h-2 w-6 rounded-full" style={{ background: s.preview.surface }} />
                      </div>
                      <div className="mt-3 h-3 w-24 rounded" style={{ background: s.preview.text, opacity: 0.85 }} />
                      <div className="mt-1.5 h-2 w-16 rounded" style={{ background: s.preview.text, opacity: 0.4 }} />
                      <span
                        className="absolute bottom-3 right-3 inline-flex items-center rounded-md px-2 py-1 text-[10px] font-medium"
                        style={{ background: s.preview.accent, color: s.preview.bg }}
                      >
                        Aa
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">{s.label}</p>
                        <p className="text-xs text-muted-foreground">{s.tags.join(" · ")}</p>
                      </div>
                      {stylePackId === s.id && (
                        <span className="grid size-5 place-items-center rounded-full bg-origin text-origin-foreground">
                          <Check className="size-3" />
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </StepShell>
          )}

          {step === 6 && (
            <StepShell title="Ready to generate" subtitle="Here's what Origyn will build. You can change everything after.">
              <ReviewView
                name={name || suggestName(idea)}
                idea={idea}
                appType={appType}
                stylePackId={stylePackId}
                plan={plan}
                included={included}
                planned={planned}
              />
            </StepShell>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex items-center justify-between">
        <Button variant="ghost" onClick={back} disabled={step === 0} className={step === 0 ? "invisible" : ""}>
          <ArrowLeft className="size-4" /> Back
        </Button>
        <Button onClick={next} disabled={!canNext} size="lg">
          {step === STEPS.length - 1 ? (
            <>
              <Sparkles className="size-4" /> Generate app
            </>
          ) : (
            <>
              Continue <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function StepShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function PlanLoading() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin text-origin" />
      Sharpening your idea, scoping the MVP, and drafting the data model…
    </div>
  );
}

function PlanView({
  plan,
  simulated,
  included,
  setIncluded,
  onRegenerate,
}: {
  plan: ProjectPlan;
  simulated: boolean;
  included: Record<string, boolean>;
  setIncluded: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onRegenerate: () => void;
}) {
  return (
    <div className="space-y-5">
      {simulated && (
        <Alert variant="info">
          <FlaskConical />
          <AlertDescription>
            Preview plan — no AI provider connected yet. Add a key in{" "}
            <Link
              href="/ai-providers"
              className="font-medium text-info underline-offset-2 hover:underline"
            >
              AI Providers
            </Link>{" "}
            for tailored output.
          </AlertDescription>
        </Alert>
      )}
      <Card className="p-5">
        <div className="mb-1 flex items-center gap-2">
          <Wand2 className="size-4 text-origin" />
          <p className="text-sm font-medium text-foreground">Improved idea</p>
        </div>
        <p className="text-sm text-muted-foreground">{plan.improvedIdea}</p>
        <div className="mt-3 flex items-center gap-2">
          <Users className="size-4 text-muted-foreground" />
          <p className="text-sm text-foreground">
            <span className="text-muted-foreground">Target customer:</span> {plan.targetCustomer}
          </p>
        </div>
      </Card>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium text-foreground">MVP features</p>
          <Button variant="ghost" size="sm" onClick={onRegenerate}>
            <RefreshCw className="size-3.5" /> Regenerate
          </Button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {plan.features.map((f) => {
            const on = included[f.title] ?? f.included;
            return (
              <button
                key={f.title}
                onClick={() => setIncluded((s) => ({ ...s, [f.title]: !on }))}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                  on ? "border-origin/50 bg-origin/5" : "border-border bg-card opacity-60"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-4 shrink-0 place-items-center rounded border",
                    on ? "border-origin bg-origin text-origin-foreground" : "border-border"
                  )}
                >
                  {on && <Check className="size-2.5" />}
                </span>
                <span>
                  <span className="block text-sm font-medium text-foreground">{f.title}</span>
                  <span className="block text-xs text-muted-foreground">{f.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4">
          <div className="mb-2 flex items-center gap-2">
            <Layers className="size-4 text-muted-foreground" />
            <p className="text-sm font-medium">Pages</p>
          </div>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {plan.pages.map((p) => (
              <li key={p.name}>
                <span className="text-foreground">{p.name}</span> — {p.purpose}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-4">
          <div className="mb-2 flex items-center gap-2">
            <Database className="size-4 text-muted-foreground" />
            <p className="text-sm font-medium">Data model</p>
          </div>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {plan.entities.map((e) => (
              <li key={e.name}>
                <span className="font-mono text-foreground">{e.name}</span>
                <span className="text-xs"> · {e.fields.join(", ")}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-4">
        <div className="mb-2 flex items-center gap-2">
          <DollarSign className="size-4 text-muted-foreground" />
          <p className="text-sm font-medium">Monetization</p>
        </div>
        <ul className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-3">
          {plan.monetization.map((m) => (
            <li key={m} className="flex items-start gap-1.5">
              <Check className="mt-0.5 size-3 shrink-0 text-origin" /> {m}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function ReviewView({
  name,
  idea,
  appType,
  stylePackId,
  plan,
  included,
  planned,
}: {
  name: string;
  idea: string;
  appType?: AppType;
  stylePackId: StylePackId;
  plan: ProjectPlan | null;
  included: Record<string, boolean>;
  planned: Record<string, boolean>;
}) {
  const appLabel = APP_TYPES.find((a) => a.id === appType)?.label ?? "App";
  const styleLabel = STYLE_PACKS.find((s) => s.id === stylePackId)?.label;
  const features = plan?.features.filter((f) => included[f.title] ?? f.included) ?? [];
  const plannedConnectors = CONNECTORS.filter((c) => planned[c.type]);
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <p className="text-lg font-semibold text-foreground">{name}</p>
        <p className="mt-1 text-sm text-muted-foreground">{idea}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="origin">{appLabel}</Badge>
          {styleLabel && <Badge variant="muted">{styleLabel}</Badge>}
          <Badge variant="muted">{features.length} features</Badge>
          <Badge variant="muted">{plannedConnectors.length} connectors planned</Badge>
        </div>
      </Card>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <Card className="p-4">
          <p className="mb-2 font-medium">Features</p>
          <ul className="space-y-1 text-muted-foreground">
            {features.map((f) => (
              <li key={f.title} className="flex items-center gap-1.5">
                <Check className="size-3 text-origin" /> {f.title}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-4">
          <p className="mb-2 font-medium">Connectors planned</p>
          <div className="flex flex-wrap gap-1.5">
            {plannedConnectors.length ? (
              plannedConnectors.map((c) => (
                <Badge key={c.type} variant="muted">
                  {c.label}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">None selected yet.</span>
            )}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Connect these for real in Integrations after generating.
          </p>
        </Card>
      </div>
    </div>
  );
}

function GeneratingScreen({ name }: { name: string }) {
  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <div className="relative mx-auto mb-6 grid size-16 place-items-center">
          <motion.span
            className="absolute inset-0 rounded-2xl border border-origin/40"
            animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          <div className="grid size-16 place-items-center rounded-2xl border border-origin/40 bg-origin/10 text-origin">
            <Sparkles className="size-7" />
          </div>
        </div>
        <h2 className="text-xl font-semibold text-foreground">Scaffolding {name}</h2>
        <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-origin" />
          Building a starter locally and opening the editor…
        </p>
      </div>
    </div>
  );
}

function suggestName(idea: string): string {
  const word = idea
    .trim()
    .split(/\s+/)
    .find((w) => w.length > 3 && /^[a-zA-Z]+$/.test(w));
  return word ? word.charAt(0).toUpperCase() + word.slice(1) : "Untitled";
}
