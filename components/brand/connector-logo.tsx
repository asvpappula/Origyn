import * as React from "react";
import {
  siSupabase,
  siStripe,
  siResend,
  siVercel,
  siGithub,
  siAnthropic,
  siClaude,
  siGooglegemini,
  siGoogle,
  siSnowflake,
  siClerk,
  siNeon,
  siPlanetscale,
  siPosthog,
  siSentry,
  siOpenrouter,
  type SimpleIcon,
} from "simple-icons";
import { cn } from "@/lib/utils";

/**
 * Real, official brand logos for connectors / AI providers.
 *
 * Uses the locally-installed `simple-icons` package (named exports are
 * tree-shakeable, no network/hotlinking). Each icon is `{ title, hex, path, slug }`.
 * We render the brand path filled with the official hex on a light "chip" so both
 * colored marks (Stripe, Supabase, Gemini) and near-black marks (GitHub, Vercel,
 * Resend) stay legible in BOTH light and dark themes.
 *
 * Connectors with no safe simple-icons mark (OpenAI, Groq, AWS, Slack, xAI —
 * trademark-restricted in simple-icons) fall back to the generic first-letter
 * treatment, matching the existing UI. Every connector always renders something.
 */

/** Map a connector/provider id (or explicit logo slug) → simple-icons icon. */
const ICON_BY_SLUG: Record<string, SimpleIcon> = {
  // Connectors
  supabase: siSupabase,
  stripe: siStripe,
  resend: siResend,
  vercel: siVercel,
  github: siGithub,
  snowflake: siSnowflake,
  // AI providers (BYOK)
  anthropic: siAnthropic,
  claude: siClaude,
  google: siGooglegemini,
  gemini: siGooglegemini,
  "google-gemini": siGooglegemini,
  openrouter: siOpenrouter,
  // Extras (present in simple-icons; safe to support if used)
  "google-cloud": siGoogle,
  clerk: siClerk,
  neon: siNeon,
  planetscale: siPlanetscale,
  posthog: siPosthog,
  sentry: siSentry,
};

/**
 * Connectors / providers that intentionally fall back to the generic letter mark
 * because simple-icons has no safe (trademark-cleared) glyph for them in v16:
 *   openai, groq, aws, slack, xai
 */

function resolveIcon(slug?: string): SimpleIcon | undefined {
  if (!slug) return undefined;
  return ICON_BY_SLUG[slug.toLowerCase()];
}

export interface ConnectorLogoProps {
  /** Connector/provider id or explicit logo slug used to resolve the brand mark. */
  slug?: string;
  /** Human-readable name — used for the first-letter fallback and aria-label. */
  name: string;
  /** Outer chip size in px (square). Default 40. */
  size?: number;
  /** Extra classes on the outer chip. */
  className?: string;
}

/**
 * Brand logo chip. Renders the official simple-icons mark when available,
 * otherwise the generic first-letter fallback used elsewhere in the app.
 */
export function ConnectorLogo({
  slug,
  name,
  size = 40,
  className,
}: ConnectorLogoProps) {
  const icon = resolveIcon(slug);

  // Fallback: generic first-letter chip (mirrors the existing ConnectorIcon).
  if (!icon) {
    return (
      <span
        role="img"
        aria-label={name}
        style={{ width: size, height: size }}
        className={cn(
          "grid shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-origin",
          className
        )}
      >
        <span className="font-mono text-sm font-semibold" aria-hidden>
          {name.charAt(0)}
        </span>
      </span>
    );
  }

  // Brand mark on a light chip so brand colors + near-black marks read in both
  // themes. The glyph is inset ~55% of the chip for balanced optical weight.
  const glyph = Math.round(size * 0.55);

  return (
    <span
      role="img"
      aria-label={name}
      style={{ width: size, height: size }}
      className={cn(
        "grid shrink-0 place-items-center rounded-xl border border-black/[0.06] bg-white shadow-sm",
        className
      )}
    >
      <svg
        role="presentation"
        aria-hidden
        width={glyph}
        height={glyph}
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={icon.path} fill={`#${icon.hex}`} />
      </svg>
    </span>
  );
}
