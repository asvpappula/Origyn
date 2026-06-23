import "server-only";

/**
 * AI provider abstraction. The app talks to this interface, not a vendor SDK,
 * so Anthropic / OpenAI / Groq / Gemini are interchangeable. Each provider calls
 * the vendor's real HTTP chat API with `fetch` — no SDK dependency.
 *
 * Keys MUST stay server-side ("server-only" above enforces it) and are NEVER
 * logged. The active key is resolved per-request in lib/integrations/ai-providers.ts
 * (decrypted BYOK key, else a workspace env key). When neither exists the routes
 * fall back to the deterministic simulate()/generatePlan() and label the result
 * as simulated — we never present simulated output as real.
 */
export interface AIProvider {
  readonly name: string;
  /** The model id this instance generates with (e.g. "claude-sonnet-4-6"). */
  readonly model: string;
  /** Run a single-turn completion. Returns the assistant's text. */
  complete(prompt: string, opts?: { system?: string }): Promise<string>;
}

/** Canonical provider ids that have a real implementation here. */
export type LiveProviderId = "anthropic" | "openai" | "groq" | "google";

const TIMEOUT_MS = 30_000;
const MAX_TOKENS = 2048;

/** A short, safe error that never includes the key or the raw provider body. */
class ProviderError extends Error {
  constructor(provider: string, status: number) {
    super(`${provider} request failed (${status})`);
    this.name = "ProviderError";
  }
}

async function fetchJson(
  url: string,
  init: RequestInit,
  provider: string
): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...init,
      cache: "no-store",
      signal: ctrl.signal,
    });
    if (!res.ok) throw new ProviderError(provider, res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// ── Anthropic (Messages API) ────────────────────────────────────────────────
class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  constructor(private key: string, readonly model: string) {}

  async complete(prompt: string, opts?: { system?: string }): Promise<string> {
    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "user", content: prompt }],
    };
    if (opts?.system) body.system = opts.system;
    const data = (await fetchJson(
      "https://api.anthropic.com/v1/messages",
      {
        method: "POST",
        headers: {
          "x-api-key": this.key,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify(body),
      },
      this.name
    )) as { content?: { type: string; text?: string }[] };
    return (data.content ?? [])
      .filter((c) => c.type === "text" && typeof c.text === "string")
      .map((c) => c.text as string)
      .join("")
      .trim();
  }
}

// ── OpenAI-compatible chat completions (OpenAI + Groq share this shape) ───────
class OpenAICompatProvider implements AIProvider {
  constructor(
    readonly name: string,
    private key: string,
    readonly model: string,
    private baseUrl: string
  ) {}

  async complete(prompt: string, opts?: { system?: string }): Promise<string> {
    const messages: { role: string; content: string }[] = [];
    if (opts?.system) messages.push({ role: "system", content: opts.system });
    messages.push({ role: "user", content: prompt });
    const data = (await fetchJson(
      `${this.baseUrl}/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.key}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: MAX_TOKENS,
          messages,
        }),
      },
      this.name
    )) as { choices?: { message?: { content?: string } }[] };
    return (data.choices?.[0]?.message?.content ?? "").trim();
  }
}

// ── Google Gemini (generateContent) ──────────────────────────────────────────
class GoogleProvider implements AIProvider {
  readonly name = "google";
  constructor(private key: string, readonly model: string) {}

  async complete(prompt: string, opts?: { system?: string }): Promise<string> {
    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: MAX_TOKENS },
    };
    if (opts?.system)
      body.systemInstruction = { parts: [{ text: opts.system }] };
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/` +
      `${encodeURIComponent(this.model)}:generateContent?key=` +
      `${encodeURIComponent(this.key)}`;
    const data = (await fetchJson(
      url,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      },
      this.name
    )) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return (data.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.text ?? "")
      .join("")
      .trim();
  }
}

/**
 * Build a real provider instance for a (provider, key, model) triple. Returns
 * null for an unknown provider id so callers can fall back to simulation.
 */
export function createProvider(
  provider: string,
  key: string,
  model: string
): AIProvider | null {
  switch (provider) {
    case "anthropic":
      return new AnthropicProvider(key, model);
    case "openai":
      return new OpenAICompatProvider(
        "openai",
        key,
        model,
        "https://api.openai.com/v1"
      );
    case "groq":
      return new OpenAICompatProvider(
        "groq",
        key,
        model,
        "https://api.groq.com/openai/v1"
      );
    case "google":
      return new GoogleProvider(key, model);
    default:
      return null;
  }
}

/** The env var that holds a workspace fallback key for each provider. */
const ENV_KEY: Record<LiveProviderId, string> = {
  anthropic: "ANTHROPIC_API_KEY",
  openai: "OPENAI_API_KEY",
  groq: "GROQ_API_KEY",
  google: "GOOGLE_API_KEY",
};

export function workspaceKeyFor(provider: LiveProviderId): string | undefined {
  const v = process.env[ENV_KEY[provider]];
  return v && v.trim() ? v.trim() : undefined;
}

/** Providers (in priority order) that have a workspace env key configured. */
export function providersWithWorkspaceKey(): LiveProviderId[] {
  return (Object.keys(ENV_KEY) as LiveProviderId[]).filter((p) =>
    Boolean(workspaceKeyFor(p))
  );
}

/**
 * Best-effort JSON extraction from a model's text reply. Models often wrap JSON
 * in ```json fences or add a sentence before/after; this strips fences and falls
 * back to the outermost {...} span. Returns null if nothing parses — callers
 * then fall back to deterministic simulation.
 */
export function extractJson<T = unknown>(text: string): T | null {
  if (!text) return null;
  let s = text.trim();
  // Strip a ```json … ``` (or plain ``` … ```) fence if present.
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  try {
    return JSON.parse(s) as T;
  } catch {
    // Fall back to the outermost object span.
  }
  const first = s.indexOf("{");
  const last = s.lastIndexOf("}");
  if (first !== -1 && last > first) {
    try {
      return JSON.parse(s.slice(first, last + 1)) as T;
    } catch {
      return null;
    }
  }
  return null;
}
