import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { encryptSecret, maskSecret } from "@/lib/crypto/secrets";

/**
 * Real GitHub OAuth (web application flow). Needs a registered GitHub OAuth App:
 *   GITHUB_CLIENT_ID + GITHUB_CLIENT_SECRET in the server env, with the callback
 *   URL set to <origin>/api/integrations/github/callback. The access token is
 *   verified, encrypted, and stored server-side — never sent to the browser.
 */
const SCOPES = "read:user repo";

export function githubConfigured(): boolean {
  return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
}

export function githubCallbackUrl(origin: string): string {
  return `${origin}/api/integrations/github/callback`;
}

export function buildAuthorizeUrl(origin: string, state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: githubCallbackUrl(origin),
    scope: SCOPES,
    state,
    allow_signup: "false",
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

export async function exchangeCodeForToken(
  origin: string,
  code: string
): Promise<{ token: string; scope: string } | null> {
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: githubCallbackUrl(origin),
    }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  if (!data?.access_token) return null;
  return { token: data.access_token as string, scope: (data.scope as string) ?? "" };
}

export async function fetchGithubUser(
  token: string
): Promise<{ login: string; id: number } | null> {
  const res = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "Origyn",
    },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const d = await res.json().catch(() => null);
  if (!d?.login) return null;
  return { login: d.login as string, id: d.id as number };
}

export async function storeGithubConnection(
  userId: string,
  token: string,
  scope: string,
  account: { login: string; id: number }
): Promise<void> {
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { data: conn } = await admin
    .from("integration_connections")
    .upsert(
      {
        user_id: userId,
        provider: "github",
        status: "connected",
        connection_method: "oauth",
        external_account_id: String(account.id),
        external_account_name: account.login,
        scopes: scope
          ? scope.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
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
        encrypted_secret: encryptSecret(token),
        masked_secret: maskSecret(token),
        credential_type: "oauth_token",
        updated_at: now,
      },
      { onConflict: "connection_id" }
    );
    await admin.from("integration_audit_logs").insert({
      user_id: userId,
      connection_id: conn.id,
      provider: "github",
      action: "connect",
      status: "success",
      safe_message: `Connected as ${account.login}`,
    });
  }
}

/** Best-effort: revoke this app's grant so the token is dead on GitHub's side. */
export async function revokeGithubToken(token: string): Promise<void> {
  try {
    const id = process.env.GITHUB_CLIENT_ID!;
    const secret = process.env.GITHUB_CLIENT_SECRET!;
    const basic = Buffer.from(`${id}:${secret}`).toString("base64");
    await fetch(`https://api.github.com/applications/${id}/grant`, {
      method: "DELETE",
      headers: {
        Authorization: `Basic ${basic}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "Origyn",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ access_token: token }),
    });
  } catch {
    // best effort
  }
}
