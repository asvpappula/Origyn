import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  encryptSecret,
  decryptSecret,
  maskSecret,
  secretsConfigured,
} from "@/lib/crypto/secrets";
import { testResendKey, type TestResult } from "@/lib/integrations/test";
import { revokeGithubToken } from "@/lib/integrations/github";
import { getConnector } from "@/lib/integrations/registry";

export interface SafeConnection {
  provider: string;
  status: string;
  external_account_name: string | null;
  masked_secret: string | null;
  last_verified_at: string | null;
  error_message_safe: string | null;
}

/** Real test functions for api_key connectors. Only providers listed here can be
 *  connected today; everything else stays an honest "Coming soon" in the UI. */
const API_KEY_TESTS: Record<string, (key: string) => Promise<TestResult>> = {
  resend: testResendKey,
};

async function audit(
  userId: string,
  connectionId: string | null,
  provider: string,
  action: string,
  status: string,
  safeMessage: string
): Promise<void> {
  const admin = createAdminClient();
  await admin.from("integration_audit_logs").insert({
    user_id: userId,
    connection_id: connectionId,
    provider,
    action,
    status,
    safe_message: safeMessage,
  });
}

export async function listConnections(userId: string): Promise<SafeConnection[]> {
  const admin = createAdminClient();
  const { data: conns } = await admin
    .from("integration_connections")
    .select(
      "id, provider, status, external_account_name, last_verified_at, error_message_safe"
    )
    .eq("user_id", userId);
  if (!conns?.length) return [];
  const ids = conns.map((c) => c.id as string);
  const { data: creds } = await admin
    .from("integration_credentials")
    .select("connection_id, masked_secret")
    .in("connection_id", ids);
  const maskByConn = new Map<string, string>(
    (creds ?? []).map((c) => [c.connection_id as string, c.masked_secret as string])
  );
  return conns.map((c) => ({
    provider: c.provider as string,
    status: c.status as string,
    external_account_name: (c.external_account_name as string) ?? null,
    masked_secret: maskByConn.get(c.id as string) ?? null,
    last_verified_at: (c.last_verified_at as string) ?? null,
    error_message_safe: (c.error_message_safe as string) ?? null,
  }));
}

export async function connectApiKeyConnector(
  userId: string,
  provider: string,
  key: string
): Promise<{ ok: boolean; error?: string }> {
  const def = getConnector(provider);
  if (!def || def.availability !== "api_key")
    return { ok: false, error: "This connector can't be connected yet." };
  if (!secretsConfigured())
    return { ok: false, error: "Server encryption isn't configured yet." };
  const test = API_KEY_TESTS[provider];
  if (!test) return { ok: false, error: "Unsupported connector." };
  if (!key || key.trim().length < 8)
    return { ok: false, error: "That doesn't look like a valid key." };

  const result = await test(key.trim());
  if (!result.ok) {
    await audit(userId, null, provider, "connect", "error", result.error ?? "Verification failed");
    return { ok: false, error: result.error ?? "Verification failed." };
  }

  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { data: conn } = await admin
    .from("integration_connections")
    .upsert(
      {
        user_id: userId,
        provider,
        status: "connected",
        connection_method: "api_key",
        external_account_name: def.name,
        last_verified_at: now,
        error_message_safe: null,
        updated_at: now,
      },
      { onConflict: "user_id,provider" }
    )
    .select("id")
    .single();

  if (conn?.id) {
    await admin.from("integration_credentials").upsert(
      {
        connection_id: conn.id,
        encrypted_secret: encryptSecret(key.trim()),
        masked_secret: maskSecret(key.trim()),
        credential_type: "api_key",
        updated_at: now,
      },
      { onConflict: "connection_id" }
    );
    await audit(userId, conn.id as string, provider, "connect", "success", "Verified");
  }
  return { ok: true };
}

export async function testConnector(
  userId: string,
  provider: string
): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();
  const { data: conn } = await admin
    .from("integration_connections")
    .select("id")
    .eq("user_id", userId)
    .eq("provider", provider)
    .maybeSingle();
  if (!conn) return { ok: false, error: "Not connected." };
  const { data: cred } = await admin
    .from("integration_credentials")
    .select("encrypted_secret")
    .eq("connection_id", conn.id)
    .maybeSingle();
  if (!cred) return { ok: false, error: "No credential stored." };
  const test = API_KEY_TESTS[provider];
  if (!test) return { ok: false, error: "Unsupported connector." };

  let key: string;
  try {
    key = decryptSecret(cred.encrypted_secret as string);
  } catch {
    return { ok: false, error: "Stored credential could not be read." };
  }
  const result = await test(key);
  const now = new Date().toISOString();
  await admin
    .from("integration_connections")
    .update({
      status: result.ok ? "connected" : "error",
      last_verified_at: now,
      error_message_safe: result.ok ? null : result.error ?? "Failed",
      updated_at: now,
    })
    .eq("id", conn.id);
  await audit(
    userId,
    conn.id as string,
    provider,
    "test",
    result.ok ? "success" : "error",
    result.ok ? "Verified" : result.error ?? "Failed"
  );
  return result;
}

export async function disconnectConnector(
  userId: string,
  provider: string
): Promise<{ ok: boolean }> {
  const admin = createAdminClient();
  const { data: conn } = await admin
    .from("integration_connections")
    .select("id")
    .eq("user_id", userId)
    .eq("provider", provider)
    .maybeSingle();
  if (conn) {
    if (provider === "github") {
      const { data: cred } = await admin
        .from("integration_credentials")
        .select("encrypted_secret")
        .eq("connection_id", conn.id)
        .maybeSingle();
      if (cred) {
        try {
          await revokeGithubToken(decryptSecret(cred.encrypted_secret as string));
        } catch {
          // best effort — we still drop our copy below
        }
      }
    }
    await admin
      .from("integration_credentials")
      .delete()
      .eq("connection_id", conn.id);
    await admin
      .from("integration_connections")
      .update({
        status: "not_connected",
        external_account_name: null,
        last_verified_at: null,
        error_message_safe: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", conn.id);
    await audit(userId, conn.id as string, provider, "disconnect", "success", "Disconnected");
  }
  return { ok: true };
}
