"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Loader2,
  RotateCw,
  ExternalLink,
  ArrowRight,
  AlertCircle,
  Clock,
} from "lucide-react";
import type { ConnectorDef } from "@/lib/integrations/registry";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ConnectorLogo } from "@/components/brand/connector-logo";
import { cn } from "@/lib/utils";

/** Honest connector states — mirrors the design system's status semantics. */
export type HealthStatus =
  | "not_connected"
  | "connecting"
  | "connected"
  | "verified"
  | "error"
  | "needs_credentials"
  | "coming_soon";

/** The connection record returned by GET /api/integrations (SafeConnection). */
export interface Conn {
  provider: string;
  status: string;
  external_account_name: string | null;
  masked_secret: string | null;
  last_verified_at: string | null;
  error_message_safe: string | null;
}

const STATUS_META: Record<
  HealthStatus,
  {
    label: string;
    variant: React.ComponentProps<typeof Badge>["variant"];
    dot: string;
    pulse?: boolean;
  }
> = {
  verified: { label: "Verified", variant: "origin", dot: "bg-origin" },
  connected: { label: "Connected", variant: "origin", dot: "bg-origin" },
  connecting: {
    label: "Connecting",
    variant: "info",
    dot: "bg-info",
    pulse: true,
  },
  error: { label: "Error", variant: "danger", dot: "bg-danger" },
  needs_credentials: {
    label: "Needs credentials",
    variant: "warning",
    dot: "bg-warning",
  },
  coming_soon: { label: "Coming soon", variant: "muted", dot: "bg-muted-foreground/50" },
  not_connected: {
    label: "Not connected",
    variant: "muted",
    dot: "bg-muted-foreground/50",
  },
};

export function timeAgo(iso: string | null): string | null {
  if (!iso) return null;
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

export function StatusBadge({ status }: { status: HealthStatus }) {
  const m = STATUS_META[status];
  return (
    <Badge variant={m.variant} className="font-medium">
      <span
        className={cn(
          "size-1.5 rounded-full",
          m.dot,
          m.pulse && "animate-pulse"
        )}
      />
      {m.label}
    </Badge>
  );
}

function ConnectorIcon({ def }: { def: ConnectorDef }) {
  return (
    <ConnectorLogo
      slug={def.logoSlug ?? def.id}
      name={def.name}
      size={36}
      className="size-9"
    />
  );
}

/** Exact env var names a connector needs before it can be connected — read from
 *  the real server config flags, never invented. Empty array = nothing missing. */
export function missingEnv(
  def: ConnectorDef,
  status: HealthStatus,
  encryption: boolean,
  githubOauthConfigured: boolean
): string[] {
  if (status !== "needs_credentials") return [];
  if (def.id === "github") {
    return githubOauthConfigured
      ? []
      : ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"];
  }
  if (def.method === "api_key") {
    return encryption ? [] : ["ORIGYN_ENCRYPTION_KEY"];
  }
  return [];
}

export function ConnectorHealthRow({
  def,
  conn,
  status,
  encryption,
  githubOauthConfigured,
  onChanged,
}: {
  def: ConnectorDef;
  conn: Conn | undefined;
  status: HealthStatus;
  encryption: boolean;
  githubOauthConfigured: boolean;
  onChanged: () => void;
}) {
  const [testing, setTesting] = React.useState(false);
  const verified = timeAgo(conn?.last_verified_at ?? null);
  const envVars = missingEnv(def, status, encryption, githubOauthConfigured);
  const isConnected = status === "connected" || status === "verified";

  // Real test: PATCH /api/integrations. Reflects the actual provider result —
  // never an optimistic/fake success.
  const test = async () => {
    setTesting(true);
    try {
      const r = await fetch("/api/integrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: def.id }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) toast.success(`${def.name} verified`);
      else toast.error(d.error ?? "Test failed.");
    } catch {
      toast.error("Network error.");
    } finally {
      setTesting(false);
      onChanged();
    }
  };

  return (
    <TableRow>
      {/* Service */}
      <TableCell className="min-w-[220px]">
        <div className="flex items-start gap-3">
          <ConnectorIcon def={def} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-foreground">
                {def.name}
              </p>
              <span className="hidden text-[11px] uppercase tracking-wider text-muted-foreground/70 sm:inline">
                {def.method.replace("_", " ")}
              </span>
            </div>
            <p className="mt-0.5 line-clamp-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
              {isConnected && conn?.external_account_name
                ? `Connected as ${def.id === "github" ? "@" : ""}${conn.external_account_name}`
                : def.blurb}
            </p>
            {conn?.error_message_safe && status === "error" && (
              <p className="mt-1 flex items-start gap-1 text-xs text-danger">
                <AlertCircle className="mt-px size-3 shrink-0" />
                {conn.error_message_safe}
              </p>
            )}
            {envVars.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                <span className="text-[11px] text-muted-foreground">
                  Missing env:
                </span>
                {envVars.map((v) => (
                  <code
                    key={v}
                    className="rounded bg-warning/10 px-1.5 py-0.5 font-mono text-[10px] text-warning"
                  >
                    {v}
                  </code>
                ))}
              </div>
            )}
          </div>
        </div>
      </TableCell>

      {/* Status */}
      <TableCell>
        <StatusBadge status={status} />
      </TableCell>

      {/* Last verified */}
      <TableCell className="hidden md:table-cell">
        {verified && isConnected ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3" />
            {verified}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground/50">—</span>
        )}
      </TableCell>

      {/* Actions */}
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-2">
          {status === "coming_soon" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button asChild variant="ghost" size="sm">
                  <a href={def.docsUrl} target="_blank" rel="noreferrer">
                    Setup docs
                    <ExternalLink className="size-3.5" />
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Coming soon — the setup steps are real; the secure connection is
                being finished.
              </TooltipContent>
            </Tooltip>
          ) : (
            <>
              {def.method === "api_key" && isConnected && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={test}
                  disabled={testing}
                >
                  {testing ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <RotateCw className="size-3.5" />
                  )}
                  Test
                </Button>
              )}
              <Button asChild variant={isConnected ? "ghost" : "default"} size="sm">
                <Link href="/integrations">
                  {isConnected
                    ? "Manage"
                    : status === "needs_credentials"
                      ? "Fix setup"
                      : "Connect"}
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
