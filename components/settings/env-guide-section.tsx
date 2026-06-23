"use client";

import * as React from "react";
import { Terminal, Copy, Check } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

/**
 * READ-ONLY reference of the environment variables Origyn uses. This is a guide
 * only — the browser cannot read server env, so nothing here reflects a live
 * value. The "copy" button copies the KEY NAME (never a value).
 *
 * The list is the documented set (see docs/KNOWN_GAPS.md) plus the connector /
 * AI-provider keys those features need.
 */

type EnvVar = {
  name: string;
  purpose: string;
  required: boolean;
};

type EnvGroup = {
  group: string;
  vars: EnvVar[];
};

const ENV_GROUPS: EnvGroup[] = [
  {
    group: "Core",
    vars: [
      {
        name: "ORIGYN_ENCRYPTION_KEY",
        purpose:
          "Base64, 32 bytes. Encrypts BYOK AI keys and connector secrets (AES-256-GCM). Without it, saving keys is disabled.",
        required: true,
      },
      {
        name: "NEXT_PUBLIC_SUPABASE_URL",
        purpose: "Supabase project URL for auth and data.",
        required: true,
      },
      {
        name: "NEXT_PUBLIC_SUPABASE_ANON_KEY",
        purpose: "Supabase anon (public) key used by the browser client.",
        required: true,
      },
      {
        name: "DATABASE_URL",
        purpose: "Postgres connection string (server-side data access).",
        required: true,
      },
    ],
  },
  {
    group: "Connectors",
    vars: [
      {
        name: "GITHUB_CLIENT_ID",
        purpose: "GitHub OAuth app client ID — enables the GitHub connector.",
        required: false,
      },
      {
        name: "GITHUB_CLIENT_SECRET",
        purpose: "GitHub OAuth app secret. Server-side only.",
        required: false,
      },
      {
        name: "RESEND_API_KEY",
        purpose:
          "Resend key for transactional email (optional — users can also bring their own).",
        required: false,
      },
    ],
  },
  {
    group: "Billing (Stripe)",
    vars: [
      {
        name: "STRIPE_SECRET_KEY",
        purpose: "Stripe secret key for checkout and the billing portal.",
        required: false,
      },
      {
        name: "STRIPE_WEBHOOK_SECRET",
        purpose: "Verifies incoming Stripe webhook signatures.",
        required: false,
      },
    ],
  },
  {
    group: "Workspace AI (optional)",
    vars: [
      {
        name: "ANTHROPIC_API_KEY",
        purpose: "Workspace Claude key. Falls back to user BYOK or labeled simulation.",
        required: false,
      },
      {
        name: "OPENAI_API_KEY",
        purpose: "Workspace OpenAI key (optional fallback).",
        required: false,
      },
      {
        name: "GROQ_API_KEY",
        purpose: "Workspace Groq key (optional fallback).",
        required: false,
      },
      {
        name: "GOOGLE_API_KEY",
        purpose: "Workspace Google Gemini key (optional fallback).",
        required: false,
      },
    ],
  },
];

const FRAME = "rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6";

function CopyKeyButton({ name }: { name: string }) {
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(name);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable — silently no-op (no fake success).
    }
  };
  return (
    <button
      onClick={copy}
      aria-label={`Copy ${name}`}
      title="Copy variable name"
      className="grid size-7 shrink-0 place-items-center rounded-md border border-white/10 bg-white/[0.03] text-muted-foreground transition-colors hover:bg-white/[0.07] hover:text-foreground"
    >
      {copied ? (
        <Check className="size-3.5 text-origin" />
      ) : (
        <Copy className="size-3.5" />
      )}
    </button>
  );
}

export function EnvGuideSection({ id }: { id?: string }) {
  return (
    <section id={id} className={FRAME}>
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
          <Terminal className="size-4" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Environment variables
          </h2>
          <p className="text-xs text-muted-foreground">
            What Origyn needs in its server environment to enable each feature.
          </p>
        </div>
      </div>

      <p className="mb-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-xs text-muted-foreground">
        Reference only. These are set in your deployment&apos;s server
        environment, not here — the browser can&apos;t read or change them. Copy
        a variable&apos;s name to paste into your <code>.env</code> or hosting
        dashboard.
      </p>

      <div className="space-y-5">
        {ENV_GROUPS.map((g) => (
          <div key={g.group}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground/80">
              {g.group}
            </h3>
            <div className="overflow-hidden rounded-xl border border-white/[0.06]">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Variable</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead className="w-24 text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {g.vars.map((v) => (
                    <TableRow key={v.name} className="hover:bg-white/[0.02]">
                      <TableCell className="align-top">
                        <div className="flex items-center gap-1.5">
                          <code className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[0.72rem] text-foreground">
                            {v.name}
                          </code>
                          <CopyKeyButton name={v.name} />
                        </div>
                      </TableCell>
                      <TableCell className="align-top text-xs leading-relaxed text-muted-foreground">
                        {v.purpose}
                      </TableCell>
                      <TableCell className="text-right align-top">
                        <Badge variant={v.required ? "origin" : "muted"}>
                          {v.required ? "Required" : "Optional"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
