"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Check, Sparkles, Loader2, ArrowUpRight, Users } from "lucide-react";
import { toast } from "sonner";
import { PLANS, getPlan, COMPARISON, type Plan } from "@/lib/billing/plans";
import { BezelCard } from "@/components/landing/fx/bezel-card";
import { Spotlight } from "@/components/landing/fx/spotlight";
import { Appear, AppearGroup, AppearItem } from "@/components/landing/fx/appear";
import { cn } from "@/lib/utils";

interface AccountState {
  loggedIn: boolean;
  currentPlan: string | null;
}

/** One CTA pill, shared by every plan so the buttons are always consistent.
 *  Renders a <button> (checkout actions) or an <a> (e.g. mailto), with a
 *  trailing arrow that nudges on hover and an optional loading spinner. */
function PlanCTA({
  label,
  onClick,
  href,
  busy = false,
  variant = "primary",
}: {
  label: string;
  onClick?: () => void;
  href?: string;
  busy?: boolean;
  variant?: "primary" | "soft";
}) {
  const cls = cn(
    "group/cta inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60",
    variant === "primary"
      ? "bg-origin text-origin-foreground hover:shadow-glow"
      : "border border-white/10 bg-white/[0.04] text-foreground hover:bg-white/[0.08]"
  );
  const inner = (
    <>
      {busy && <Loader2 className="size-4 animate-spin" />}
      <span>{label}</span>
      {!busy && (
        <ArrowUpRight
          className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
          strokeWidth={1.75}
        />
      )}
    </>
  );
  if (href) {
    return (
      <a href={href} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={busy} className={cls}>
      {inner}
    </button>
  );
}

function priceCaption(plan: Plan, annual: boolean): string {
  if (plan.priceMonthly === 0) return "Free forever";
  if (annual) return `Billed annually · $${plan.priceMonthly}/mo monthly`;
  if (plan.trialDays) return `${plan.trialDays}-day free trial · no card to start`;
  return " ";
}

function PlanCard({
  plan,
  annual,
  account,
  busy,
  onChoose,
}: {
  plan: Plan;
  annual: boolean;
  account: AccountState;
  busy: boolean;
  onChoose: (plan: Plan) => void;
}) {
  const price = annual ? plan.priceAnnualMonthly : plan.priceMonthly;
  const isCurrent = account.loggedIn && account.currentPlan === plan.id;
  const isFree = plan.priceMonthly === 0;
  const popular = !!plan.highlight;

  return (
    <AppearItem className="h-full">
      {/* lift the popular card on desktop only, so stacked mobile cards stay aligned */}
      <div className={cn("h-full", popular && "lg:-translate-y-4")}>
        <Spotlight className="h-full rounded-[1.75rem]">
          <BezelCard
            className={cn(
              "h-full transition-colors duration-300",
              popular ? "border-glow" : "hover:border-white/[0.1]"
            )}
            innerClassName="flex h-full flex-col p-6 md:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-foreground">
                {plan.name}
              </h3>
              {popular && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-origin/15 px-2.5 py-1 text-[11px] font-medium text-origin-soft">
                  <Sparkles className="size-3" strokeWidth={2} /> Most popular
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {plan.tagline}
            </p>

            <div className="mt-6 flex items-end gap-1.5">
              <span className="text-5xl font-semibold tracking-tight text-foreground tabular-nums">
                ${price}
              </span>
              {!isFree && (
                <span className="pb-1.5 text-sm text-muted-foreground">
                  /mo{plan.perSeat ? " · seat" : ""}
                </span>
              )}
            </div>
            <p className="mt-2 h-5 text-xs text-muted-foreground">
              {priceCaption(plan, annual)}
            </p>

            <div className="mt-5">
              {isCurrent ? (
                <span className="inline-flex h-11 w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-sm font-medium text-muted-foreground">
                  Current plan
                </span>
              ) : (
                <PlanCTA
                  label={plan.cta}
                  busy={busy}
                  variant={popular ? "primary" : "soft"}
                  onClick={() => onChoose(plan)}
                />
              )}
            </div>

            <ul className="mt-7 space-y-3 border-t border-white/[0.06] pt-6">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-origin/15 text-origin">
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                  <span className="text-foreground/85">{f}</span>
                </li>
              ))}
            </ul>
          </BezelCard>
        </Spotlight>
      </div>
    </AppearItem>
  );
}

function TeamBand({
  plan,
  annual,
  busy,
  onChoose,
}: {
  plan: Plan;
  annual: boolean;
  busy: boolean;
  onChoose: (plan: Plan) => void;
}) {
  const price = annual ? plan.priceAnnualMonthly : plan.priceMonthly;

  return (
    <Appear className="mt-6">
      <Spotlight className="rounded-[1.75rem]">
        <BezelCard innerClassName="flex flex-col gap-7 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="md:max-w-md">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-origin">
                <Users className="size-5" strokeWidth={1.5} />
              </span>
              <h3 className="text-lg font-semibold text-foreground">
                {plan.name}
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {plan.tagline} A shared workspace with pooled credits, roles, and
              one bill for everyone building together.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {plan.features.slice(0, 4).map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center gap-1.5 text-xs text-foreground/80"
                >
                  <Check className="size-3 text-origin" strokeWidth={2.5} />
                  {f}
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-4 md:items-end">
            <div className="flex items-end gap-1.5">
              <span className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                ${price}
              </span>
              <span className="pb-1 text-sm text-muted-foreground">
                /mo · seat
              </span>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:flex-row md:justify-end">
              <div className="sm:w-44">
                <PlanCTA
                  label={plan.cta}
                  busy={busy}
                  variant="primary"
                  onClick={() => onChoose(plan)}
                />
              </div>
              <div className="sm:w-40">
                <PlanCTA
                  label="Contact sales"
                  variant="soft"
                  href="mailto:sales@origyn.app?subject=Origyn%20Team%20plan"
                />
              </div>
            </div>
          </div>
        </BezelCard>
      </Spotlight>
    </Appear>
  );
}

function comparisonCell(value: string) {
  if (value === "Yes")
    return <Check className="mx-auto size-4 text-origin" strokeWidth={2.5} />;
  if (value === "—") return <span className="text-muted-foreground/40">—</span>;
  return value;
}

function ComparisonTable() {
  return (
    <div className="mt-20 hidden lg:block">
      <p className="mb-6 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
        Compare every plan
      </p>
      <BezelCard innerClassName="overflow-hidden">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-[30%] px-6 py-4 text-left font-medium text-muted-foreground">
                Feature
              </th>
              {PLANS.map((p) => (
                <th
                  key={p.id}
                  className={cn(
                    "px-4 py-4 text-center font-semibold",
                    p.highlight ? "text-origin" : "text-foreground"
                  )}
                >
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row, i) => (
              <tr
                key={row.label}
                className={cn(
                  "border-t border-white/[0.06]",
                  i % 2 === 1 && "bg-white/[0.015]"
                )}
              >
                <td className="px-6 py-3.5 text-muted-foreground">
                  {row.label}
                </td>
                {PLANS.map((p) => (
                  <td
                    key={p.id}
                    className={cn(
                      "px-4 py-3.5 text-center",
                      p.highlight
                        ? "font-medium text-foreground"
                        : "text-foreground/80"
                    )}
                  >
                    {comparisonCell(row.value(p))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </BezelCard>
    </div>
  );
}

function BillingToggle({
  annual,
  setAnnual,
}: {
  annual: boolean;
  setAnnual: (v: boolean) => void;
}) {
  const options: { value: boolean; label: string }[] = [
    { value: false, label: "Monthly" },
    { value: true, label: "Annual" },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Billing interval"
      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
    >
      {options.map((opt) => {
        const active = annual === opt.value;
        return (
          <button
            key={opt.label}
            role="radio"
            aria-checked={active}
            onClick={() => setAnnual(opt.value)}
            className={cn(
              "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "text-origin-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId="billing-active-pill"
                className="absolute inset-0 rounded-full bg-origin"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {opt.label}
              {opt.value && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                    active
                      ? "bg-black/15 text-origin-foreground"
                      : "bg-origin/15 text-origin"
                  )}
                >
                  −17%
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function PricingTable() {
  const [annual, setAnnual] = React.useState(true);
  const [account, setAccount] = React.useState<AccountState>({
    loggedIn: false,
    currentPlan: null,
  });
  const [busyPlan, setBusyPlan] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/billing/usage");
        if (r.ok) {
          const d = await r.json();
          setAccount({
            loggedIn: d.configured === true,
            currentPlan: d.plan ?? null,
          });
        }
      } catch {
        // not logged in / offline
      }
    })();
  }, []);

  const choose = async (plan: Plan) => {
    if (plan.id === "free") {
      window.location.href = account.loggedIn ? "/dashboard" : "/sign-up";
      return;
    }
    if (!account.loggedIn) {
      window.location.href = `/sign-up?plan=${plan.id}`;
      return;
    }
    setBusyPlan(plan.id);
    try {
      const r = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          interval: annual ? "annual" : "monthly",
        }),
      });
      if (r.ok) {
        const d = await r.json();
        if (d.url) {
          window.location.href = d.url;
          return;
        }
      }
      if (r.status === 503) {
        toast.message("Billing isn't connected yet");
      } else {
        toast.error("Could not start checkout");
      }
    } catch {
      toast.error("Could not start checkout");
    } finally {
      setBusyPlan(null);
    }
  };

  const mainPlans = PLANS.filter((p) => p.id !== "team");
  const teamPlan = getPlan("team");

  return (
    <>
      <div className="flex justify-center">
        <BillingToggle annual={annual} setAnnual={setAnnual} />
      </div>

      <AppearGroup className="mx-auto mt-10 grid max-w-md grid-cols-1 gap-5 lg:max-w-none lg:grid-cols-3 lg:gap-6">
        {mainPlans.map((p) => (
          <PlanCard
            key={p.id}
            plan={p}
            annual={annual}
            account={account}
            busy={busyPlan === p.id}
            onChoose={choose}
          />
        ))}
      </AppearGroup>

      <TeamBand
        plan={teamPlan}
        annual={annual}
        busy={busyPlan === "team"}
        onChoose={choose}
      />

      <ComparisonTable />
    </>
  );
}
