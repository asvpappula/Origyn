import { Sparkles, Boxes, MousePointerClick, Rocket, Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const steps: { icon: LucideIcon; title: string; desc: string; active?: boolean }[] = [
  {
    icon: Sparkles,
    title: "Create your workspace",
    desc: "Free, no credit card. You're on this step right now.",
    active: true,
  },
  {
    icon: Boxes,
    title: "Describe your idea",
    desc: "One sentence — Origyn scopes it and generates a real app.",
  },
  {
    icon: MousePointerClick,
    title: "Edit it live",
    desc: "Click any section and tell the AI what to change.",
  },
  {
    icon: Rocket,
    title: "Ship to your Vercel",
    desc: "Deploy production-ready code you fully own.",
  },
];

/** Signup support module: an onboarding step-timeline. Reassures new founders
 *  by showing the short path from account to a live app. Vertical node/line
 *  shape — deliberately unlike the readiness ring used in the product. */
export function GettingStartedChecklist() {
  return (
    <div>
      <h2 className="text-balance text-[2rem] font-semibold leading-[1.1] tracking-tight text-foreground xl:text-[2.35rem]">
        Four steps to your{" "}
        <span className="font-serif italic text-gradient-origin">first launch</span>
      </h2>
      <p className="mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground">
        Create your account and Origyn walks you from idea to a live,
        production-ready app.
      </p>

      <ol className="mt-8">
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className="absolute left-[1.0625rem] top-9 h-[calc(100%-1.5rem)] w-px bg-white/10"
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-[2.125rem] shrink-0 place-items-center rounded-full border",
                s.active
                  ? "border-origin/40 bg-origin/15 text-origin"
                  : "border-white/10 bg-card text-muted-foreground"
              )}
            >
              <s.icon className="size-4" strokeWidth={1.75} />
            </span>
            <div className="pt-1">
              <div className="flex items-center gap-2">
                <p
                  className={cn(
                    "text-sm font-medium",
                    s.active ? "text-foreground" : "text-foreground/80"
                  )}
                >
                  {s.title}
                </p>
                {s.active && (
                  <span className="rounded-full bg-origin/15 px-2 py-0.5 text-[10px] font-medium text-origin-soft">
                    You&apos;re here
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {s.desc}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-1 inline-flex items-center gap-2 text-xs text-muted-foreground">
        <Check className="size-3.5 text-origin" strokeWidth={2.5} />
        No credit card required to start.
      </p>
    </div>
  );
}
