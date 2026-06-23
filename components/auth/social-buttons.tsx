"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Github, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
    </svg>
  );
}

/** OAuth entry points + an "or with email" divider. Real OAuth via Supabase
 *  when configured (providers must be enabled in the dashboard); mock fallback
 *  otherwise. Shows a per-provider spinner until the browser redirects. */
export function SocialButtons({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const signUp = useAuthStore((s) => s.signUp);
  const signIn = useAuthStore((s) => s.signIn);
  const [busy, setBusy] = React.useState<"github" | "google" | null>(null);
  const next = mode === "sign-up" ? "/onboarding" : "/dashboard";

  const oauth = async (provider: "github" | "google") => {
    setBusy(provider);
    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${next}`,
        },
      });
      if (error) {
        setBusy(null);
        toast.error(`${provider}: ${error.message}`);
      }
      return; // success redirects the browser to the provider
    }
    // Mock fallback
    if (mode === "sign-up") {
      signUp(`founder@${provider}.dev`, "Founder");
      toast.success("Welcome to Origyn");
      router.push("/onboarding");
    } else {
      signIn(`founder@${provider}.dev`, "Founder");
      toast.success("Signed in");
      router.push("/dashboard");
    }
  };

  const verb = mode === "sign-up" ? "Sign up" : "Sign in";
  const btn =
    "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60";

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => oauth("github")}
          disabled={!!busy}
          aria-label={`${verb} with GitHub`}
          className={btn}
        >
          {busy === "github" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Github className="size-4" />
          )}
          GitHub
        </button>
        <button
          type="button"
          onClick={() => oauth("google")}
          disabled={!!busy}
          aria-label={`${verb} with Google`}
          className={btn}
        >
          {busy === "google" ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
          Google
        </button>
      </div>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">or with email</span>
        <div className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
