import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { secretsConfigured } from "@/lib/crypto/secrets";
import {
  listAiProviders,
  saveAiProvider,
  removeAiProvider,
  setDefaultAiProvider,
} from "@/lib/integrations/ai-providers";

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
  if (!user)
    return NextResponse.json({
      configured: false,
      encryption: secretsConfigured(),
      providers: [],
    });
  return NextResponse.json({
    configured: true,
    encryption: secretsConfigured(),
    providers: await listAiProviders(user.id),
  });
}

export async function POST(req: Request) {
  const user = await requireUser();
  if (!user)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { provider, key, model } = body ?? {};
  if (typeof provider !== "string" || typeof key !== "string")
    return NextResponse.json({ error: "Missing provider or key." }, { status: 400 });
  const res = await saveAiProvider(
    user.id,
    provider,
    key,
    typeof model === "string" ? model : undefined
  );
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PATCH(req: Request) {
  const user = await requireUser();
  if (!user)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { provider, model } = body ?? {};
  if (typeof provider !== "string")
    return NextResponse.json({ error: "Missing provider." }, { status: 400 });
  const res = await setDefaultAiProvider(
    user.id,
    provider,
    typeof model === "string" ? model : undefined
  );
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function DELETE(req: Request) {
  const user = await requireUser();
  if (!user)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (typeof body?.provider !== "string")
    return NextResponse.json({ error: "Missing provider." }, { status: 400 });
  await removeAiProvider(user.id, body.provider);
  return NextResponse.json({ ok: true });
}
