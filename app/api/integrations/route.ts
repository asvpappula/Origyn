import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { secretsConfigured } from "@/lib/crypto/secrets";
import { githubConfigured } from "@/lib/integrations/github";
import {
  listConnections,
  connectApiKeyConnector,
  testConnector,
  disconnectConnector,
} from "@/lib/integrations/connectors";

export const runtime = "nodejs";

async function requireUser() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  const user = await requireUser();
  return NextResponse.json({
    configured: !!user,
    encryption: secretsConfigured(),
    supabaseConnected: isSupabaseConfigured(),
    oauthConfigured: { github: githubConfigured() },
    connections: user ? await listConnections(user.id) : [],
  });
}

export async function POST(req: Request) {
  const user = await requireUser();
  if (!user)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { provider, key } = body ?? {};
  if (typeof provider !== "string" || typeof key !== "string")
    return NextResponse.json({ error: "Missing provider or key." }, { status: 400 });
  const res = await connectApiKeyConnector(user.id, provider, key);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PATCH(req: Request) {
  const user = await requireUser();
  if (!user)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (typeof body?.provider !== "string")
    return NextResponse.json({ error: "Missing provider." }, { status: 400 });
  const res = await testConnector(user.id, body.provider);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function DELETE(req: Request) {
  const user = await requireUser();
  if (!user)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (typeof body?.provider !== "string")
    return NextResponse.json({ error: "Missing provider." }, { status: 400 });
  await disconnectConnector(user.id, body.provider);
  return NextResponse.json({ ok: true });
}
