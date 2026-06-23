import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { githubConfigured, buildAuthorizeUrl } from "@/lib/integrations/github";

export const runtime = "nodejs";

/** Kicks off GitHub OAuth: mints a CSRF state, stores it in a short-lived
 *  httpOnly cookie, and redirects the browser to GitHub's consent screen. */
export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  if (!isSupabaseConfigured())
    return NextResponse.redirect(`${origin}/sign-in?next=/integrations`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.redirect(`${origin}/sign-in?next=/integrations`);

  if (!githubConfigured())
    return NextResponse.redirect(`${origin}/integrations?error=github_unconfigured`);

  const state = crypto.randomBytes(16).toString("hex");
  const res = NextResponse.redirect(buildAuthorizeUrl(origin, state));
  res.cookies.set("gh_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
