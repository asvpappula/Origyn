"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Loader2,
  Check,
  Star,
  Trash2,
  RotateCw,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import { AI_PROVIDERS, type AiProviderDef } from "@/lib/integrations/registry";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface SafeProvider {
  provider: string;
  masked_key: string;
  default_model: string | null;
  is_default: boolean;
  status: "connected" | "error";
  last_tested_at: string | null;
  error_message_safe: string | null;
}

function timeAgo(iso: string | null): string | null {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function StatusBadge({ status }: { status: "connected" | "error" | "none" }) {
  const map = {
    connected: { cls: "bg-success/12 text-success", dot: "bg-success", label: "Connected" },
    error: { cls: "bg-danger/12 text-danger", dot: "bg-danger", label: "Error" },
    none: { cls: "bg-white/[0.06] text-muted-foreground", dot: "bg-muted-foreground/50", label: "Not connected" },
  }[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", map.cls)}>
      <span className={cn("size-1.5 rounded-full", map.dot)} />
      {map.label}
    </span>
  );
}

function ProviderCard({
  def,
  saved,
  disabled,
  onChanged,
}: {
  def: AiProviderDef;
  saved?: SafeProvider;
  disabled: boolean;
  onChanged: () => void;
}) {
  const [key, setKey] = React.useState("");
  const [model, setModel] = React.useState(saved?.default_model ?? def.defaultModel);
  const [busy, setBusy] = React.useState<null | "save" | "test" | "remove" | "default">(null);

  React.useEffect(() => {
    setModel(saved?.default_model ?? def.defaultModel);
  }, [saved?.default_model, def.defaultModel]);

  const status: "connected" | "error" | "none" = saved
    ? saved.status === "connected"
      ? "connected"
      : "error"
    : "none";

  const save = async () => {
    if (!key.trim()) return toast.error("Paste your API key first.");
    setBusy("save");
    try {
      const r = await fetch("/api/ai-providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: def.id, key: key.trim(), model }),
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast.success(`${def.name} connected`);
        setKey("");
        onChanged();
      } else {
        toast.error(d.error ?? "Could not connect.");
      }
    } catch {
      toast.error("Network error.");
    } finally {
      setBusy(null);
    }
  };

  const test = async () => {
    setBusy("test");
    try {
      const r = await fetch("/api/ai-providers/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: def.id }),
      });
      const d = await r.json();
      if (r.ok && d.ok) toast.success(`${def.name} key is valid`);
      else toast.error(d.error ?? "Test failed.");
      onChanged();
    } catch {
      toast.error("Network error.");
    } finally {
      setBusy(null);
    }
  };

  const setDefault = async (nextModel?: string) => {
    setBusy("default");
    try {
      const r = await fetch("/api/ai-providers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: def.id, model: nextModel ?? model }),
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast.success(`${def.name} is now your default`);
        onChanged();
      } else toast.error(d.error ?? "Could not set default.");
    } catch {
      toast.error("Network error.");
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    setBusy("remove");
    try {
      await fetch("/api/ai-providers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: def.id }),
      });
      toast.success(`${def.name} removed`);
      onChanged();
    } catch {
      toast.error("Network error.");
    } finally {
      setBusy(null);
    }
  };

  const lastTested = timeAgo(saved?.last_tested_at ?? null);

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-card/60 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">{def.name}</h3>
            {saved?.is_default && (
              <span className="inline-flex items-center gap-1 rounded-full bg-origin/15 px-2 py-0.5 text-[10px] font-medium text-origin-soft">
                <Star className="size-2.5 fill-current" /> Default
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{def.blurb}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      {saved && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-mono text-foreground/80">
            <KeyRound className="size-3" /> {saved.masked_key}
          </span>
          {lastTested && <span>· tested {lastTested}</span>}
        </div>
      )}

      {status === "error" && saved?.error_message_safe && (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-danger">
          <AlertCircle className="mt-px size-3.5 shrink-0" /> {saved.error_message_safe}
        </p>
      )}

      {/* Model */}
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Default model
          </span>
          <select
            value={model}
            onChange={(e) => {
              setModel(e.target.value);
              if (saved?.is_default) setDefault(e.target.value);
            }}
            disabled={disabled}
            className="h-10 w-full rounded-xl border border-input bg-background/40 px-3 text-sm text-foreground outline-none focus-visible:border-origin/70 focus-visible:ring-2 focus-visible:ring-origin/25 disabled:opacity-50"
          >
            {def.models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        {saved && status === "connected" && !saved.is_default && (
          <button
            onClick={() => setDefault()}
            disabled={!!busy || disabled}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07] disabled:opacity-50"
          >
            {busy === "default" ? <Loader2 className="size-4 animate-spin" /> : <Star className="size-4" />}
            Make default
          </button>
        )}
      </div>

      {/* Key + actions */}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder={saved ? "Paste a new key to rotate" : def.keyPlaceholder}
          autoComplete="off"
          disabled={disabled}
          className="h-10 flex-1 rounded-xl border border-input bg-background/40 px-3.5 font-mono text-sm text-foreground outline-none placeholder:font-sans placeholder:text-muted-foreground/70 focus-visible:border-origin/70 focus-visible:ring-2 focus-visible:ring-origin/25 disabled:opacity-50"
        />
        <button
          onClick={save}
          disabled={!!busy || disabled}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-origin px-4 text-sm font-medium text-origin-foreground transition-all hover:shadow-glow disabled:opacity-60"
        >
          {busy === "save" ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          {saved ? "Update" : "Connect"}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <a
          href={def.keysUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
        >
          Get a key <ExternalLink className="size-3" />
        </a>
        <span className="text-muted-foreground/70">{def.keyHint}</span>
        {saved && (
          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={test}
              disabled={!!busy}
              className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
            >
              {busy === "test" ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCw className="size-3.5" />}
              Test
            </button>
            <button
              onClick={remove}
              disabled={!!busy}
              className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-danger disabled:opacity-50"
            >
              {busy === "remove" ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
              Remove
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AiProvidersClient() {
  const [loading, setLoading] = React.useState(true);
  const [encryption, setEncryption] = React.useState(true);
  const [rows, setRows] = React.useState<SafeProvider[]>([]);

  const load = React.useCallback(async () => {
    try {
      const r = await fetch("/api/ai-providers");
      if (r.ok) {
        const d = await r.json();
        setRows(d.providers ?? []);
        setEncryption(d.encryption ?? false);
      }
    } catch {
      // leave previous state
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const byId = new Map(rows.map((r) => [r.provider, r]));
  const defaultRow = rows.find((r) => r.is_default && r.status === "connected");

  return (
    <div className="container max-w-3xl py-8 md:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          AI Providers
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Bring your own API key. Origyn encrypts it on the server, never exposes
          it to the browser, and uses it only from secure server routes. You&apos;re
          billed by the provider directly.
        </p>
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 text-foreground/80">
          <ShieldCheck className="size-3.5 text-origin" /> Keys encrypted at rest (AES-256-GCM)
        </span>
        {defaultRow ? (
          <span>
            Default: <span className="text-foreground">{defaultRow.provider}</span> ·{" "}
            <span className="font-mono">{defaultRow.default_model}</span>
          </span>
        ) : (
          <span>No default provider set yet.</span>
        )}
      </div>

      {!encryption && (
        <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
          <AlertCircle className="mt-px size-4 shrink-0" />
          <span>
            Key storage needs setup: set <code className="font-mono">ORIGYN_ENCRYPTION_KEY</code>{" "}
            (32-byte base64) in the server env, then restart. Until then, keys can&apos;t be saved.
          </span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {AI_PROVIDERS.map((p) => (
            <Skeleton key={p.id} className="h-44 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {AI_PROVIDERS.map((def) => (
            <ProviderCard
              key={def.id}
              def={def}
              saved={byId.get(def.id)}
              disabled={!encryption}
              onChanged={load}
            />
          ))}
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
        You are responsible for usage and billing on each provider. Origyn never
        stores prompts with your key and never logs secrets.
      </p>
    </div>
  );
}
