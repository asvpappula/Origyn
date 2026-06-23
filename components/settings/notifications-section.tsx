"use client";

import * as React from "react";
import { Bell, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** The notification categories we persist. Keys are stable — they map 1:1 to
 *  the `notifications` object stored in Supabase auth user metadata (or, when
 *  Supabase isn't configured, to localStorage). */
type NotificationKey =
  | "product_updates"
  | "security_alerts"
  | "billing"
  | "weekly_digest";

type NotificationPrefs = Record<NotificationKey, boolean>;

const CATEGORIES: {
  key: NotificationKey;
  label: string;
  desc: string;
  /** Security alerts are always-on; we don't let users disable them. */
  locked?: boolean;
}[] = [
  {
    key: "product_updates",
    label: "Product updates",
    desc: "New features, improvements, and the occasional changelog.",
  },
  {
    key: "security_alerts",
    label: "Security alerts",
    desc: "Sign-ins from new devices and important account safety notices.",
    locked: true,
  },
  {
    key: "billing",
    label: "Billing & receipts",
    desc: "Payment confirmations, renewals, and credit-limit notices.",
  },
  {
    key: "weekly_digest",
    label: "Weekly digest",
    desc: "A short summary of your projects and activity each week.",
  },
];

const DEFAULTS: NotificationPrefs = {
  product_updates: true,
  security_alerts: true,
  billing: true,
  weekly_digest: false,
};

const LS_KEY = "origyn-notifications";

function coercePrefs(raw: unknown): NotificationPrefs {
  const out = { ...DEFAULTS };
  if (raw && typeof raw === "object") {
    for (const c of CATEGORIES) {
      const v = (raw as Record<string, unknown>)[c.key];
      if (typeof v === "boolean") out[c.key] = v;
    }
  }
  // Security alerts can't be turned off.
  out.security_alerts = true;
  return out;
}

const FRAME =
  "rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6";

export function NotificationsSection({ id }: { id?: string }) {
  const supabase = isSupabaseConfigured();
  const [prefs, setPrefs] = React.useState<NotificationPrefs>(DEFAULTS);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);
  const lastSaved = React.useRef<NotificationPrefs>(DEFAULTS);

  // Load current prefs: from Supabase user metadata when configured, else LS.
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (supabase) {
          const { createClient } = await import("@/lib/supabase/client");
          const { data } = await createClient().auth.getUser();
          const next = coercePrefs(data.user?.user_metadata?.notifications);
          if (mounted) {
            setPrefs(next);
            lastSaved.current = next;
          }
        } else if (typeof window !== "undefined") {
          const stored = window.localStorage.getItem(LS_KEY);
          const next = coercePrefs(stored ? JSON.parse(stored) : null);
          if (mounted) {
            setPrefs(next);
            lastSaved.current = next;
          }
        }
      } catch {
        // Fall back to defaults — non-fatal.
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [supabase]);

  const toggle = (key: NotificationKey) => {
    setPrefs((p) => {
      const next = { ...p, [key]: !p[key] };
      setDirty(JSON.stringify(next) !== JSON.stringify(lastSaved.current));
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      if (supabase) {
        const { createClient } = await import("@/lib/supabase/client");
        const { error } = await createClient().auth.updateUser({
          data: { notifications: prefs },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
      } else if (typeof window !== "undefined") {
        window.localStorage.setItem(LS_KEY, JSON.stringify(prefs));
      }
      lastSaved.current = prefs;
      setDirty(false);
      toast.success("Notification preferences saved");
    } catch {
      toast.error("Could not save preferences");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id={id} className={FRAME}>
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
          <Bell className="size-4" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
          <p className="text-xs text-muted-foreground">
            Choose what Origyn emails you about.
          </p>
        </div>
      </div>

      <div className="divide-y divide-white/[0.06]">
        {CATEGORIES.map((c) => (
          <div
            key={c.key}
            className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">{c.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{c.desc}</p>
              {c.locked && (
                <p className="mt-1 text-[0.7rem] font-medium uppercase tracking-wide text-muted-foreground/70">
                  Always on
                </p>
              )}
            </div>
            <Switch
              checked={prefs[c.key]}
              onCheckedChange={() => toggle(c.key)}
              disabled={loading || c.locked}
              aria-label={c.label}
            />
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {supabase
            ? "Saved to your account — syncs across devices."
            : "Saved on this device until you sign in with Supabase."}
        </p>
        <button
          onClick={save}
          disabled={!dirty || saving || loading}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-origin px-4 text-sm font-medium text-origin-foreground transition-all hover:shadow-glow disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Check className="size-4" />
          )}
          Save
        </button>
      </div>
    </section>
  );
}
