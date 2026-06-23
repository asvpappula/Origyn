"use client";

import * as React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import {
  CONNECTORS,
  CONNECTOR_CATEGORIES,
  type ConnectorDef,
  type ConnectorCategory,
} from "@/lib/integrations/registry";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  ConnectorHealthRow,
  type Conn,
  type HealthStatus,
} from "@/components/connectors/connector-health-row";

interface IntegrationsResponse {
  configured: boolean;
  encryption: boolean;
  supabaseConnected: boolean;
  oauthConfigured: Record<string, boolean>;
  connections: Conn[];
}

/**
 * Resolve the honest health status for a connector from REAL data only.
 * Mirrors the model in integrations-client + the design system status semantics:
 *  - workspace (Supabase): connected if the workspace has Supabase, else not.
 *  - coming_soon: registry-declared stub, never connectable yet.
 *  - connected/error: from the stored connection's real verified status.
 *  - needs_credentials: connectable in principle but the server is missing the
 *    required env (GitHub OAuth app, or the encryption key for api-key keys).
 */
function resolveStatus(
  def: ConnectorDef,
  conn: Conn | undefined,
  data: IntegrationsResponse
): HealthStatus {
  if (def.availability === "workspace")
    return data.supabaseConnected ? "connected" : "not_connected";
  if (def.availability === "coming_soon") return "coming_soon";
  if (conn?.status === "connecting") return "connecting";
  if (conn?.status === "connected") return "connected";
  if (conn?.status === "error") return "error";
  if (def.availability === "oauth" && !data.oauthConfigured[def.id])
    return "needs_credentials";
  if (def.method === "api_key" && !data.encryption) return "needs_credentials";
  return "not_connected";
}

const ATTENTION: HealthStatus[] = ["error", "needs_credentials"];

function SummaryTile({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof CheckCircle2;
  label: string;
  value: number;
  tone: "origin" | "warning" | "muted";
}) {
  return (
    <Card className="flex items-center gap-3 bg-card/60 p-4">
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl border",
          tone === "origin" && "border-origin/30 bg-origin/10 text-origin",
          tone === "warning" && "border-warning/30 bg-warning/10 text-warning",
          tone === "muted" &&
            "border-border bg-white/[0.03] text-muted-foreground"
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-semibold tabular-nums leading-none text-foreground">
          {value}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{label}</p>
      </div>
    </Card>
  );
}

export function ConnectorHealthClient() {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [data, setData] = React.useState<IntegrationsResponse | null>(null);

  const load = React.useCallback(async () => {
    setError(false);
    try {
      const r = await fetch("/api/integrations", { cache: "no-store" });
      if (!r.ok) throw new Error("request failed");
      const d = (await r.json()) as IntegrationsResponse;
      setData({
        configured: !!d.configured,
        encryption: !!d.encryption,
        supabaseConnected: !!d.supabaseConnected,
        oauthConfigured: d.oauthConfigured ?? {},
        connections: d.connections ?? [],
      });
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const connByProvider = React.useMemo(
    () => new Map((data?.connections ?? []).map((c) => [c.provider, c])),
    [data]
  );

  // Status for every connector, derived once from real data.
  const rows = React.useMemo(() => {
    if (!data) return [];
    return CONNECTORS.map((def) => ({
      def,
      conn: connByProvider.get(def.id),
      status: resolveStatus(def, connByProvider.get(def.id), data),
    }));
  }, [data, connByProvider]);

  const counts = React.useMemo(() => {
    let connected = 0;
    let attention = 0;
    let comingSoon = 0;
    for (const r of rows) {
      if (r.status === "connected" || r.status === "verified") connected++;
      else if (ATTENTION.includes(r.status)) attention++;
      else if (r.status === "coming_soon") comingSoon++;
    }
    return { connected, attention, comingSoon };
  }, [rows]);

  return (
    <div className="container max-w-5xl py-8 md:py-10">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Connector Health
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
            One real view of every service your apps connect to — live status,
            one-click test, missing env vars, and setup help. A connector only
            reads &ldquo;Connected&rdquo; after a real verification.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={load}
          disabled={loading}
          className="shrink-0"
        >
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
          Refresh
        </Button>
      </header>

      {/* Summary strip — derived from real data */}
      {loading ? (
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[4.75rem] w-full rounded-xl" />
          ))}
        </div>
      ) : data ? (
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <SummaryTile
            icon={CheckCircle2}
            label="Connected & verified"
            value={counts.connected}
            tone="origin"
          />
          <SummaryTile
            icon={AlertTriangle}
            label="Need attention"
            value={counts.attention}
            tone="warning"
          />
          <SummaryTile
            icon={Clock3}
            label="Coming soon"
            value={counts.comingSoon}
            tone="muted"
          />
        </div>
      ) : null}

      {/* Encryption notice — honest: api-key connectors can't store keys without it */}
      {data && !data.encryption && !loading && !error && (
        <Alert variant="warning" className="mb-6">
          <AlertTriangle />
          <AlertTitle>Server encryption isn&apos;t configured</AlertTitle>
          <AlertDescription>
            API-key connectors can&apos;t store credentials until{" "}
            <code className="rounded bg-warning/10 px-1.5 py-0.5 font-mono text-[11px] text-warning">
              ORIGYN_ENCRYPTION_KEY
            </code>{" "}
            is set in the server env. Secrets are never stored without it.
          </AlertDescription>
        </Alert>
      )}

      {/* Error state */}
      {error && !loading ? (
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertTitle>Couldn&apos;t load connector health</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>
              We couldn&apos;t reach the integrations service. Check your
              connection and try again.
            </span>
            <Button variant="outline" size="sm" onClick={load}>
              <RefreshCw className="size-3.5" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : loading ? (
        <div className="space-y-3">
          <Skeleton className="h-9 w-32 rounded-lg" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[4.5rem] w-full rounded-xl" />
          ))}
        </div>
      ) : !data || rows.length === 0 ? (
        <Card className="bg-card/60 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            No connectors are available yet.
          </p>
        </Card>
      ) : (
        <div className="space-y-7">
          {CONNECTOR_CATEGORIES.map((category) => {
            const group = rows.filter((r) => r.def.category === category);
            if (group.length === 0) return null;
            return (
              <CategorySection
                key={category}
                category={category}
                group={group}
                data={data}
                onChanged={load}
              />
            );
          })}
        </div>
      )}

      {/* AI providers cross-link — they live on their own real surface */}
      {data && !loading && !error && (
        <Link
          href="/ai-providers"
          className="group mt-6 flex items-center gap-4 rounded-xl border border-border bg-card/60 p-4 transition-colors hover:border-white/[0.14]"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-origin/30 bg-origin/10 text-origin">
            <Sparkles className="size-5" strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">
              AI model providers
            </p>
            <p className="text-xs text-muted-foreground">
              Bring-your-own OpenAI, Anthropic, Gemini, Grok, or OpenRouter keys
              — managed and verified separately.
            </p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground/0 transition-colors group-hover:text-muted-foreground" />
        </Link>
      )}

      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-origin/70" />
        Secrets are encrypted at rest and never sent to your browser. Every test
        runs a real request against the provider.
      </p>
    </div>
  );
}

function CategorySection({
  category,
  group,
  data,
  onChanged,
}: {
  category: ConnectorCategory;
  group: { def: ConnectorDef; conn: Conn | undefined; status: HealthStatus }[];
  data: IntegrationsResponse;
  onChanged: () => void;
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <section>
        <div className="mb-2 flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {category}
          </h2>
          <span className="text-xs text-muted-foreground/50">
            {group.length}
          </span>
        </div>
        <Card className="overflow-hidden bg-card/60">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">
                  Last verified
                </TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {group.map(({ def, conn, status }) => (
                <ConnectorHealthRow
                  key={def.id}
                  def={def}
                  conn={conn}
                  status={status}
                  encryption={data.encryption}
                  githubOauthConfigured={!!data.oauthConfigured[def.id]}
                  onChanged={onChanged}
                />
              ))}
            </TableBody>
          </Table>
        </Card>
      </section>
    </TooltipProvider>
  );
}
