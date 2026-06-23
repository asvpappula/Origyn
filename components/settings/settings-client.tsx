"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  User,
  UserCog,
  LogOut,
  ArrowUpRight,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Sparkles,
  Blocks,
  KeyRound,
  AlertTriangle,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getPlan, type PlanId } from "@/lib/billing/plans";
import { Avatar } from "@/components/ui/avatar";
import { NotificationsSection } from "@/components/settings/notifications-section";
import { AppearanceSection } from "@/components/settings/appearance-section";
import { EnvGuideSection } from "@/components/settings/env-guide-section";
import { DataSection } from "@/components/settings/data-section";

function Section({
  icon: Icon,
  title,
  desc,
  id,
  children,
}: {
  icon: typeof User;
  title: string;
  desc?: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          {desc && <p className="text-xs text-muted-foreground">{desc}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function SettingsClient() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const signOut = useAuthStore((s) => s.signOut);

  const [name, setName] = React.useState(user?.name ?? "");
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [usage, setUsage] = React.useState<{
    plan: PlanId;
    used: number;
    limit: number;
    remaining: number;
  } | null>(null);
  const [managing, setManaging] = React.useState(false);

  React.useEffect(() => {
    setName(user?.name ?? "");
  }, [user?.name]);

  React.useEffect(() => {
    (async () => {
      if (
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("checkout") === "success"
      ) {
        try {
          await fetch("/api/billing/sync", { method: "POST" });
        } catch {
          /* ignore */
        }
        toast.success("You're upgraded!", { description: "Your new plan is active." });
        window.history.replaceState({}, "", "/settings");
      }
      try {
        const r = await fetch("/api/billing/usage");
        if (r.ok) setUsage(await r.json());
      } catch {
        /* ignore */
      }
    })();
  }, []);

  const plan = usage ? getPlan(usage.plan) : null;
  const pct =
    usage && usage.limit
      ? Math.min(100, Math.round((usage.used / usage.limit) * 100))
      : 0;

  const saveProfile = async () => {
    const trimmed = name.trim();
    if (!trimmed) return toast.error("Name can't be empty.");
    setSavingProfile(true);
    try {
      if (isSupabaseConfigured()) {
        const { createClient } = await import("@/lib/supabase/client");
        const { error } = await createClient().auth.updateUser({
          data: { name: trimmed },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
      }
      if (user) setUser({ ...user, name: trimmed });
      toast.success("Profile updated");
    } finally {
      setSavingProfile(false);
    }
  };

  const manageBilling = async () => {
    setManaging(true);
    try {
      const r = await fetch("/api/billing/portal", { method: "POST" });
      if (r.ok) {
        const d = await r.json();
        if (d.url) {
          window.location.href = d.url;
          return;
        }
      }
      toast.message("Billing isn't connected yet", {
        description: "Stripe will be enabled soon — your plan and credits already work.",
      });
    } catch {
      toast.error("Could not open billing");
    } finally {
      setManaging(false);
    }
  };

  const onSignOut = async () => {
    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      await createClient().auth.signOut();
    }
    signOut();
    router.push("/");
    router.refresh();
  };

  const nameChanged = name.trim() !== (user?.name ?? "").trim();

  return (
    <div className="container max-w-3xl space-y-5 py-8 md:py-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account, plan, and security.
        </p>
      </header>

      {/* In-page nav */}
      <nav className="flex flex-wrap gap-1.5">
        {[
          { href: "#profile", label: "Profile" },
          { href: "#account", label: "Account" },
          { href: "#plan", label: "Plan & usage" },
          { href: "#ai-providers", label: "AI keys" },
          { href: "#connectors", label: "Connectors" },
          { href: "#notifications", label: "Notifications" },
          { href: "#appearance", label: "Appearance" },
          { href: "#security", label: "Security" },
          { href: "#environment", label: "Environment" },
          { href: "#data", label: "Data" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-white/[0.14] hover:text-foreground"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Profile */}
      <Section id="profile" icon={User} title="Profile" desc="How you appear across Origyn.">
        <div className="flex items-center gap-3">
          <Avatar name={user?.name} email={user?.email} className="size-12 text-base" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {user?.name ?? "Founder"}
            </p>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Display name
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="h-10 w-full rounded-xl border border-input bg-background/40 px-3.5 text-sm outline-none focus-visible:border-origin/70 focus-visible:ring-2 focus-visible:ring-origin/25"
            />
          </label>
          <button
            onClick={saveProfile}
            disabled={!nameChanged || savingProfile}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-origin px-4 text-sm font-medium text-origin-foreground transition-all hover:shadow-glow disabled:opacity-50"
          >
            {savingProfile ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            Save
          </button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Your email is managed by your sign-in method and can&apos;t be changed here.
        </p>
      </Section>

      {/* Account — identity, auth method, sign out */}
      <Section
        id="account"
        icon={UserCog}
        title="Account"
        desc="Your sign-in identity and session."
      >
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="truncate font-medium text-foreground">
              {user?.email ?? "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Sign-in method</dt>
            <dd className="font-medium text-foreground">
              {isSupabaseConfigured() ? "Email + OAuth (Supabase)" : "Local session"}
            </dd>
          </div>
        </dl>
        <button
          onClick={onSignOut}
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07]"
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </Section>

      {/* Plan & usage */}
      <Section id="plan" icon={CreditCard} title="Plan &amp; usage" desc="Credits and billing.">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">Current plan</span>
            {plan && (
              <span className="rounded-full bg-origin/15 px-2.5 py-0.5 text-xs font-medium text-origin-soft">
                {plan.name}
              </span>
            )}
          </div>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:text-origin"
          >
            View plans <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        {usage && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">AI credits used this period</span>
              <span className="font-mono tabular-nums text-foreground">
                {usage.used} / {usage.limit}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-origin" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {usage.remaining} credits left.
            </p>
          </div>
        )}
        <button
          onClick={manageBilling}
          disabled={managing}
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07] disabled:opacity-50"
        >
          {managing && <Loader2 className="size-3.5 animate-spin" />}
          Manage billing
        </button>
      </Section>

      {/* Notifications — real persistence (Supabase user metadata or localStorage) */}
      <NotificationsSection id="notifications" />

      {/* Appearance — real theme switcher (next-themes) + restart product tour */}
      <AppearanceSection id="appearance" />

      {/* AI Provider Keys — summary + manage on the dedicated page */}
      <Section
        id="ai-providers"
        icon={Sparkles}
        title="AI provider keys"
        desc="Bring your own model keys (BYOK)."
      >
        <p className="text-sm text-muted-foreground">
          Add your own Anthropic, OpenAI, Groq, or Google keys to run generation
          on your account. Keys are encrypted on the server (AES-256-GCM) and
          never exposed to your browser.
        </p>
        <Link
          href="/ai-providers"
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-origin/30 bg-origin/10 px-3.5 text-sm font-medium text-origin-soft transition-colors hover:bg-origin/15"
        >
          Manage AI providers <ArrowRight className="size-4" />
        </Link>
      </Section>

      {/* Connectors — summary + manage on the dedicated page */}
      <Section
        id="connectors"
        icon={Blocks}
        title="Connectors"
        desc="GitHub, Vercel, email and more."
      >
        <p className="text-sm text-muted-foreground">
          Connect external services to deploy, sync code, and send email. See
          live connection health, test each link, and find any missing setup.
        </p>
        <Link
          href="/connectors"
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07]"
        >
          Manage connectors <ArrowRight className="size-4" />
        </Link>
      </Section>

      {/* Security */}
      <Section id="security" icon={ShieldCheck} title="Security" desc="How your keys and session are protected.">
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Key storage</dt>
            <dd className="font-medium text-foreground">Encrypted (AES-256-GCM)</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Session</dt>
            <dd className="font-medium text-foreground">
              {isSupabaseConfigured()
                ? "Supabase-managed, expires automatically"
                : "Local to this device"}
            </dd>
          </div>
        </dl>
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-xs text-muted-foreground">
          <KeyRound className="mt-px size-3.5 shrink-0 text-origin" />
          Provider and connector keys are encrypted on the server (AES-256-GCM)
          and never exposed to your browser. Manage who you&apos;re signed in as
          from the Account section above.
        </p>
      </Section>

      {/* Environment variables — read-only guide (browser can't read server env) */}
      <EnvGuideSection id="environment" />

      {/* Data — real export + real local clear; honest account-deletion pointer */}
      <DataSection id="data" />

      {/* Danger zone — honest, no fake destructive button */}
      <section className="rounded-2xl border border-danger/20 bg-danger/[0.04] p-5 sm:p-6">
        <div className="mb-2 flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg border border-danger/20 bg-danger/10 text-danger">
            <AlertTriangle className="size-4" strokeWidth={1.75} />
          </span>
          <h2 className="text-sm font-semibold text-foreground">Danger zone</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Deleting your account permanently removes your projects, settings, and
          stored keys. This can&apos;t be undone yet through self-serve — email{" "}
          <a
            href="mailto:support@origyn.app?subject=Delete%20my%20account"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            support@origyn.app
          </a>{" "}
          and we&apos;ll handle it within 48 hours.
        </p>
      </section>
    </div>
  );
}
