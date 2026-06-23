import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  encryptSecret,
  decryptSecret,
  maskSecret,
  secretsConfigured,
} from "@/lib/crypto/secrets";
import { testAiProviderKey } from "@/lib/integrations/test";
import { getAiProvider } from "@/lib/integrations/registry";
import {
  createProvider,
  workspaceKeyFor,
  providersWithWorkspaceKey,
  type AIProvider,
  type LiveProviderId,
} from "@/lib/ai/provider";

/** Columns safe to return to the client. The encrypted key is NEVER selected
 *  outside the few server functions that decrypt it to run a test. */
const SAFE_COLS =
  "provider, masked_key, default_model, is_default, status, last_tested_at, error_message_safe";

export interface SafeProvider {
  provider: string;
  masked_key: string;
  default_model: string | null;
  is_default: boolean;
  status: "connected" | "error";
  last_tested_at: string | null;
  error_message_safe: string | null;
}

export async function listAiProviders(userId: string): Promise<SafeProvider[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_ai_providers")
    .select(SAFE_COLS)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  return (data as SafeProvider[]) ?? [];
}

/** Verify a new key, then (only if valid) encrypt + store it. We never persist
 *  an unverified key as "connected". */
export async function saveAiProvider(
  userId: string,
  provider: string,
  key: string,
  model?: string
): Promise<{ ok: boolean; error?: string }> {
  if (!secretsConfigured())
    return { ok: false, error: "Server encryption isn't configured yet." };
  const def = getAiProvider(provider);
  if (!def) return { ok: false, error: "Unknown provider." };
  if (!key || key.trim().length < 8)
    return { ok: false, error: "That doesn't look like a valid key." };

  const test = await testAiProviderKey(provider, key.trim());
  if (!test.ok)
    return { ok: false, error: test.error ?? "The key could not be verified." };

  const now = new Date().toISOString();
  const admin = createAdminClient();
  const { error } = await admin.from("user_ai_providers").upsert(
    {
      user_id: userId,
      provider,
      encrypted_api_key: encryptSecret(key.trim()),
      masked_key: maskSecret(key.trim()),
      default_model:
        model && def.models.some((m) => m.id === model)
          ? model
          : def.defaultModel,
      status: "connected",
      last_tested_at: now,
      error_message_safe: null,
      updated_at: now,
    },
    { onConflict: "user_id,provider" }
  );
  if (error) return { ok: false, error: "Could not save the key." };
  return { ok: true };
}

/** Re-test the stored key for a provider and update its status. */
export async function retestAiProvider(
  userId: string,
  provider: string
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_ai_providers")
    .select("encrypted_api_key")
    .eq("user_id", userId)
    .eq("provider", provider)
    .maybeSingle();
  if (!data) return { ok: false, error: "No key saved for this provider." };

  let key: string;
  try {
    key = decryptSecret(data.encrypted_api_key as string);
  } catch {
    return { ok: false, error: "Stored key could not be read. Re-add it." };
  }
  const test = await testAiProviderKey(provider, key);
  const now = new Date().toISOString();
  await admin
    .from("user_ai_providers")
    .update({
      status: test.ok ? "connected" : "error",
      last_tested_at: now,
      error_message_safe: test.ok ? null : test.error ?? "Verification failed.",
      updated_at: now,
    })
    .eq("user_id", userId)
    .eq("provider", provider);
  return { ok: test.ok, error: test.ok ? undefined : test.error };
}

export async function removeAiProvider(
  userId: string,
  provider: string
): Promise<void> {
  const admin = createAdminClient();
  await admin
    .from("user_ai_providers")
    .delete()
    .eq("user_id", userId)
    .eq("provider", provider);
}

/** Make one provider the default (and optionally set its model); clears the flag
 *  on all the user's other providers. */
export async function setDefaultAiProvider(
  userId: string,
  provider: string,
  model?: string
): Promise<{ ok: boolean; error?: string }> {
  const def = getAiProvider(provider);
  if (!def) return { ok: false, error: "Unknown provider." };
  const admin = createAdminClient();
  await admin
    .from("user_ai_providers")
    .update({ is_default: false })
    .eq("user_id", userId);
  const update: Record<string, unknown> = {
    is_default: true,
    updated_at: new Date().toISOString(),
  };
  if (model && def.models.some((m) => m.id === model)) update.default_model = model;
  const { error } = await admin
    .from("user_ai_providers")
    .update(update)
    .eq("user_id", userId)
    .eq("provider", provider);
  if (error) return { ok: false, error: "Could not update the default." };
  return { ok: true };
}

/** Provider ids that have a real implementation in lib/ai/provider.ts. Other
 *  registry providers (xai, openrouter) are storable/testable but not yet wired
 *  for generation, so the resolver skips them and uses a fallback. */
const LIVE_IDS = new Set<LiveProviderId>([
  "anthropic",
  "openai",
  "groq",
  "google",
]);

function isLiveId(id: string): id is LiveProviderId {
  return LIVE_IDS.has(id as LiveProviderId);
}

/** The outcome of resolving who should run a generation for this request.
 *  `provider` is null when no usable key exists → callers must simulate. */
export interface ResolvedProvider {
  provider: AIProvider | null;
  /** "byok" = user's stored key · "workspace" = env key · "none" = simulate. */
  source: "byok" | "workspace" | "none";
}

/** Resolve a workspace (env-key) provider in priority order, or null. */
function resolveWorkspaceProvider(): ResolvedProvider {
  for (const id of providersWithWorkspaceKey()) {
    const key = workspaceKeyFor(id);
    const def = getAiProvider(id);
    if (!key || !def) continue;
    const instance = createProvider(id, key, def.defaultModel);
    if (instance) return { provider: instance, source: "workspace" };
  }
  return { provider: null, source: "none" };
}

/**
 * Resolve the AI provider that should handle this request:
 *  1. The user's default BYOK key (decrypted) if it's a live, connected provider.
 *  2. Else a workspace env key (ANTHROPIC/OPENAI/GROQ/GOOGLE_API_KEY).
 *  3. Else null → the route falls back to deterministic simulation.
 * The plaintext key is only ever held in this function's scope and the provider
 * instance; it is never logged or returned to the caller.
 */
export async function resolveActiveProvider(
  userId?: string | null
): Promise<ResolvedProvider> {
  if (userId && secretsConfigured()) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("user_ai_providers")
        .select("provider, encrypted_api_key, default_model, status")
        .eq("user_id", userId)
        .eq("is_default", true)
        .maybeSingle();

      if (
        data &&
        data.status === "connected" &&
        typeof data.provider === "string" &&
        isLiveId(data.provider)
      ) {
        const def = getAiProvider(data.provider);
        const model =
          (typeof data.default_model === "string" && data.default_model) ||
          def?.defaultModel ||
          "";
        if (model) {
          const key = decryptSecret(data.encrypted_api_key as string);
          const instance = createProvider(data.provider, key, model);
          if (instance) return { provider: instance, source: "byok" };
        }
      }
    } catch {
      // Decryption/DB failure — fall through to a workspace key or simulation.
    }
  }
  return resolveWorkspaceProvider();
}
