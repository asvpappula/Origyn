"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Search,
  Loader2,
  Check,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  RotateCw,
  Trash2,
  Sparkles,
  Github,
} from "lucide-react";
import {
  CONNECTORS,
  CONNECTOR_CATEGORIES,
  type ConnectorDef,
  type ConnectorCategory,
} from "@/lib/integrations/registry";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ConnectorLogo } from "@/components/brand/connector-logo";
import { cn } from "@/lib/utils";

interface Conn {
  provider: string;
  status: string;
  external_account_name: string | null;
  masked_secret: string | null;
  last_verified_at: string | null;
  error_message_safe: string | null;
}

type OAuthConfigured = Record<string, boolean>;
type StatusKind = "connected" | "error" | "not_connected" | "needs_setup" | "coming_soon";

function timeAgo(iso: string | null): string | null {
  if (!iso) return null;
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

function resolveStatus(
  def: ConnectorDef,
  conn: Conn | undefined,
  supabaseConnected: boolean,
  oauth: OAuthConfigured
): StatusKind {
  if (def.availability === "workspace")
    return supabaseConnected ? "connected" : "not_connected";
  if (def.availability === "coming_soon") return "coming_soon";
  if (conn?.status === "connected") return "connected";
  if (conn?.status === "error") return "error";
  if (def.availability === "oauth" && !oauth[def.id]) return "needs_setup";
  return "not_connected";
}

const STATUS_META: Record<StatusKind, { label: string; cls: string; dot: string }> = {
  connected: { label: "Connected", cls: "bg-success/12 text-success", dot: "bg-success" },
  error: { label: "Error", cls: "bg-danger/12 text-danger", dot: "bg-danger" },
  not_connected: {
    label: "Not connected",
    cls: "bg-white/[0.06] text-muted-foreground",
    dot: "bg-muted-foreground/50",
  },
  needs_setup: { label: "Needs setup", cls: "bg-warning/12 text-warning", dot: "bg-warning" },
  coming_soon: { label: "Coming soon", cls: "bg-info/12 text-info", dot: "bg-info" },
};

function StatusBadge({ kind }: { kind: StatusKind }) {
  const m = STATUS_META[kind];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", m.cls)}>
      <span className={cn("size-1.5 rounded-full", m.dot)} />
      {m.label}
    </span>
  );
}

function ConnectorIcon({ def }: { def: ConnectorDef }) {
  return (
    <ConnectorLogo
      slug={def.logoSlug ?? def.id}
      name={def.name}
      size={40}
      className="size-10"
    />
  );
}

function SetupDialog({
  def,
  conn,
  status,
  supabaseConnected,
  oauthConfigured,
  onClose,
  onChanged,
}: {
  def: ConnectorDef;
  conn: Conn | undefined;
  status: StatusKind;
  supabaseConnected: boolean;
  oauthConfigured: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [key, setKey] = React.useState("");
  const [busy, setBusy] = React.useState<null | "connect" | "test" | "disconnect">(null);
  // Derive origin after mount (never during render) to avoid any SSR mismatch.
  const [origin, setOrigin] = React.useState("");
  React.useEffect(() => setOrigin(window.location.origin), []);

  const connect = async () => {
    if (!key.trim()) return toast.error("Paste your key first.");
    setBusy("connect");
    try {
      const r = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: def.id, key: key.trim() }),
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast.success(`${def.name} connected`);
        setKey("");
        onChanged();
      } else toast.error(d.error ?? "Could not connect.");
    } catch {
      toast.error("Network error.");
    } finally {
      setBusy(null);
    }
  };

  const test = async () => {
    setBusy("test");
    try {
      const r = await fetch("/api/integrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: def.id }),
      });
      const d = await r.json();
      if (r.ok && d.ok) toast.success(`${def.name} is connected`);
      else toast.error(d.error ?? "Test failed.");
      onChanged();
    } catch {
      toast.error("Network error.");
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async () => {
    setBusy("disconnect");
    try {
      await fetch("/api/integrations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: def.id }),
      });
      toast.success(`${def.name} disconnected`);
      onChanged();
    } catch {
      toast.error("Network error.");
    } finally {
      setBusy(null);
    }
  };

  const verified = timeAgo(conn?.last_verified_at ?? null);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <ConnectorIcon def={def} />
            <div>
              <DialogTitle>{def.name}</DialogTitle>
              <DialogDescription>
                {def.category} · {def.method.replace("_", " ")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <StatusBadge kind={status} />
            {verified && status === "connected" && (
              <span className="text-xs text-muted-foreground">Verified {verified}</span>
            )}
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">{def.blurb}</p>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Permissions
            </p>
            <ul className="space-y-1.5">
              {def.scopes.map((s) => (
                <li key={s.label} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-origin" strokeWidth={2.5} />
                  <span>
                    <span className="font-medium text-foreground">{s.label}</span>{" "}
                    <span className="text-muted-foreground">— {s.why}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Setup
            </p>
            <ol className="space-y-1 text-sm text-muted-foreground">
              {def.setup.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-foreground/50">{i + 1}.</span> {s}
                </li>
              ))}
            </ol>
            <a
              href={def.docsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              Open docs <ExternalLink className="size-3" />
            </a>
          </div>

          {conn?.error_message_safe && status === "error" && (
            <p className="flex items-start gap-1.5 text-xs text-danger">
              <AlertCircle className="mt-px size-3.5 shrink-0" /> {conn.error_message_safe}
            </p>
          )}

          {/* Action area */}
          {def.availability === "oauth" ? (
            status === "connected" ? (
              <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                {conn?.external_account_name && (
                  <p className="flex items-center gap-1.5 text-sm text-foreground">
                    <Github className="size-3.5" /> Connected as{" "}
                    <span className="font-medium">@{conn.external_account_name}</span>
                  </p>
                )}
                <button
                  onClick={disconnect}
                  disabled={!!busy}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-sm font-medium text-foreground hover:text-danger disabled:opacity-50"
                >
                  {busy === "disconnect" ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-3.5" />}
                  Disconnect
                </button>
              </div>
            ) : oauthConfigured ? (
              <a
                href="/api/integrations/github/start"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-origin text-sm font-medium text-origin-foreground transition-all hover:shadow-glow"
              >
                <Github className="size-4" /> Connect with GitHub
              </a>
            ) : (
              <div className="space-y-2 rounded-xl border border-warning/20 bg-warning/5 p-3 text-sm text-warning">
                <p>This server doesn&apos;t have a GitHub OAuth app configured yet.</p>
                <div className="rounded-lg bg-black/20 p-2 font-mono text-[11px] text-foreground/80">
                  Callback URL:
                  <br />
                  {origin}/api/integrations/github/callback
                </div>
                <p className="text-xs text-warning/90">
                  Register the app, then set GITHUB_CLIENT_ID and
                  GITHUB_CLIENT_SECRET in the server env and restart.
                </p>
              </div>
            )
          ) : def.availability === "api_key" ? (
            status === "connected" ? (
              <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                {conn?.masked_secret && (
                  <p className="font-mono text-xs text-foreground/80">{conn.masked_secret}</p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={test}
                    disabled={!!busy}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-sm font-medium text-foreground hover:bg-white/[0.07] disabled:opacity-50"
                  >
                    {busy === "test" ? <Loader2 className="size-4 animate-spin" /> : <RotateCw className="size-3.5" />}
                    Test
                  </button>
                  <button
                    onClick={disconnect}
                    disabled={!!busy}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-sm font-medium text-foreground hover:text-danger disabled:opacity-50"
                  >
                    {busy === "disconnect" ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-3.5" />}
                    Disconnect
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <input
                  type="password"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder={def.keyPlaceholder ?? "Paste your API key"}
                  autoComplete="off"
                  className="h-10 w-full rounded-xl border border-input bg-background/40 px-3.5 font-mono text-sm outline-none placeholder:font-sans placeholder:text-muted-foreground/70 focus-visible:border-origin/70 focus-visible:ring-2 focus-visible:ring-origin/25"
                />
                <button
                  onClick={connect}
                  disabled={!!busy}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-origin px-4 text-sm font-medium text-origin-foreground transition-all hover:shadow-glow disabled:opacity-60"
                >
                  {busy === "connect" ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                  Connect &amp; verify
                </button>
              </div>
            )
          ) : def.availability === "workspace" ? (
            <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-sm text-muted-foreground">
              {supabaseConnected
                ? "This Origyn workspace runs on Supabase — auth and your data are already connected."
                : "Supabase isn't configured for this workspace yet."}
            </p>
          ) : (
            <p className="rounded-xl border border-info/20 bg-info/5 px-3.5 py-3 text-sm text-info">
              This connector is coming soon. The setup above is real — we&apos;re
              finishing the secure backend connection.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function IntegrationsClient() {
  const [loading, setLoading] = React.useState(true);
  const [supabaseConnected, setSupabaseConnected] = React.useState(false);
  const [oauthConfigured, setOauthConfigured] = React.useState<OAuthConfigured>({});
  const [conns, setConns] = React.useState<Conn[]>([]);
  const [aiCount, setAiCount] = React.useState(0);
  const [query, setQuery] = React.useState("");
  const [cat, setCat] = React.useState<ConnectorCategory | "All">("All");
  const [openId, setOpenId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      const [ir, ar] = await Promise.all([
        fetch("/api/integrations"),
        fetch("/api/ai-providers"),
      ]);
      if (ir.ok) {
        const d = await ir.json();
        setConns(d.connections ?? []);
        setSupabaseConnected(!!d.supabaseConnected);
        setOauthConfigured(d.oauthConfigured ?? {});
      }
      if (ar.ok) {
        const d = await ar.json();
        setAiCount(
          (d.providers ?? []).filter((p: { status: string }) => p.status === "connected").length
        );
      }
    } catch {
      // keep state
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  // OAuth round-trip result toasts (?connected= / ?error=).
  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("connected") === "github") {
      toast.success("GitHub connected");
      window.history.replaceState({}, "", "/integrations");
      load();
    }
    const err = sp.get("error");
    if (err && err.startsWith("github_")) {
      const map: Record<string, string> = {
        github_unconfigured: "GitHub OAuth isn't set up on the server yet.",
        github_state: "Security check failed — please try connecting again.",
        github_token: "GitHub didn't return an access token.",
        github_verify: "Couldn't verify your GitHub account.",
        github_store: "Couldn't save the GitHub connection.",
      };
      toast.error(map[err] ?? "GitHub connection failed.");
      window.history.replaceState({}, "", "/integrations");
    }
  }, [load]);

  const connByProvider = new Map(conns.map((c) => [c.provider, c]));
  const q = query.trim().toLowerCase();
  const visible = CONNECTORS.filter(
    (c) =>
      (cat === "All" || c.category === cat) &&
      (c.name.toLowerCase().includes(q) || c.blurb.toLowerCase().includes(q))
  );

  const openDef = openId ? CONNECTORS.find((c) => c.id === openId) : null;

  return (
    <div className="container max-w-5xl py-8 md:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Integrations
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Connect the services your apps need. Credentials are encrypted
          server-side and a connector only shows &ldquo;Connected&rdquo; after we
          verify it with a real request.
        </p>
      </header>

      <Link
        href="/ai-providers"
        className="mb-6 flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-card/60 p-4 transition-colors hover:border-white/[0.12]"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-origin/30 bg-origin/10 text-origin">
          <Sparkles className="size-5" strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">AI model providers</p>
          <p className="text-xs text-muted-foreground">
            {aiCount > 0
              ? `${aiCount} connected · bring your own OpenAI, Anthropic, Gemini, Grok, or OpenRouter key`
              : "Bring your own OpenAI, Anthropic, Gemini, Grok, or OpenRouter key"}
          </p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
      </Link>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search connectors"
            className="h-10 w-full rounded-xl border border-input bg-background/40 pl-9 pr-3 text-sm outline-none focus-visible:border-origin/70 focus-visible:ring-2 focus-visible:ring-origin/25"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["All", ...CONNECTOR_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                cat === c
                  ? "bg-white/[0.08] text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {CONNECTORS.map((c) => (
            <Skeleton key={c.id} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] py-16 text-center text-sm text-muted-foreground">
          No connectors match your search.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {visible.map((def) => {
            const conn = connByProvider.get(def.id);
            const status = resolveStatus(def, conn, supabaseConnected, oauthConfigured);
            return (
              <button
                key={def.id}
                onClick={() => setOpenId(def.id)}
                className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-card/60 p-4 text-left transition-colors hover:border-white/[0.12]"
              >
                <ConnectorIcon def={def} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {def.name}
                    </p>
                    <StatusBadge kind={status} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {status === "connected" && conn?.external_account_name
                      ? `Connected as @${conn.external_account_name}`
                      : def.blurb}
                  </p>
                  <p className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground/70">
                    {def.category}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-origin/70" />
        Secrets are encrypted at rest and never sent to your browser. Connect,
        test, and disconnect are all logged for your account.
      </p>

      {openDef && (
        <SetupDialog
          def={openDef}
          conn={connByProvider.get(openDef.id)}
          status={resolveStatus(openDef, connByProvider.get(openDef.id), supabaseConnected, oauthConfigured)}
          supabaseConnected={supabaseConnected}
          oauthConfigured={!!oauthConfigured[openDef.id]}
          onClose={() => setOpenId(null)}
          onChanged={load}
        />
      )}
    </div>
  );
}
