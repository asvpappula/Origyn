import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Run on everything except static assets and API routes:
     * - _next/static, _next/image, favicon, icon, images
     * - api (handled separately; AI routes do their own checks)
     */
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
