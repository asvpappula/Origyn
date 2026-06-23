import "server-only";

/**
 * Server-only connection tests. Each makes a minimal, read-only request to the
 * provider to verify a key is valid. Returns only safe messages — the key and
 * raw provider responses never reach the client and are never logged.
 */
export interface TestResult {
  ok: boolean;
  detail?: string;
  error?: string;
}

const TIMEOUT_MS = 10_000;

async function check(
  url: string,
  headers: Record<string, string>
): Promise<TestResult> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers,
      cache: "no-store",
      signal: ctrl.signal,
    });
    if (res.ok) return { ok: true };
    if (res.status === 401 || res.status === 403)
      return { ok: false, error: "The key was rejected by the provider." };
    if (res.status === 429)
      return { ok: false, error: "Rate limited by the provider — try again shortly." };
    return { ok: false, error: `The provider returned an error (${res.status}).` };
  } catch {
    return { ok: false, error: "Couldn't reach the provider. Check the key and try again." };
  } finally {
    clearTimeout(timer);
  }
}

const AI_TESTS: Record<string, (key: string) => Promise<TestResult>> = {
  openai: (key) =>
    check("https://api.openai.com/v1/models", { Authorization: `Bearer ${key}` }),
  groq: (key) =>
    check("https://api.groq.com/openai/v1/models", {
      Authorization: `Bearer ${key}`,
    }),
  anthropic: (key) =>
    check("https://api.anthropic.com/v1/models", {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    }),
  google: (key) =>
    check(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
      {}
    ),
  xai: (key) =>
    check("https://api.x.ai/v1/models", { Authorization: `Bearer ${key}` }),
  openrouter: (key) =>
    check("https://openrouter.ai/api/v1/auth/key", {
      Authorization: `Bearer ${key}`,
    }),
};

export async function testAiProviderKey(
  provider: string,
  key: string
): Promise<TestResult> {
  const fn = AI_TESTS[provider];
  if (!fn) return { ok: false, error: "Unknown provider." };
  return fn(key);
}

export async function testResendKey(key: string): Promise<TestResult> {
  return check("https://api.resend.com/domains", {
    Authorization: `Bearer ${key}`,
  });
}
