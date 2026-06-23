import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  githubConfigured,
  exchangeCodeForToken,
  fetchGithubUser,
  storeGithubConnection,
} from "@/lib/integrations/github";

export const runtime = "nodejs";

/** Handles GitHub's redirect: validates the CSRF state, exchanges the code for
 *  a token, verifies the account, and stores the encrypted connection. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const { origin } = url;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const back = (qs: string) => {
    const res = NextResponse.redirect(`${origin}/integrations?${qs}`);
    res.cookies.delete("gh_oauth_state");
    return res;
  };

  if (!isSupabaseConfigured() || !githubConfigured())
    return back("error=github_unconfigured");

  const jar = await cookies();
  const expected = jar.get("gh_oauth_state")?.value;
  if (!code || !state || !expected || state !== expected)
    return back("error=github_state");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    const res = NextResponse.redirect(`${origin}/sign-in?next=/integrations`);
    res.cookies.delete("gh_oauth_state");
    return res;
  }

  const tok = await exchangeCodeForToken(origin, code);
  if (!tok) return back("error=github_token");

  const account = await fetchGithubUser(tok.token);
  if (!account) return back("error=github_verify");

  try {
    await storeGithubConnection(user.id, tok.token, tok.scope, account);
  } catch {
    return back("error=github_store");
  }
  return back("connected=github");
}
