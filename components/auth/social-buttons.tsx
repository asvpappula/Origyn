"use client";

import { useRouter } from "next/navigation";
import { Github } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";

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

/** Real OAuth via Supabase when configured (providers must be enabled in the
 *  Supabase dashboard); mock fallback otherwise. */
export function SocialButtons({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const signUp = useAuthStore((s) => s.signUp);
  const signIn = useAuthStore((s) => s.signIn);
  const next = mode === "sign-up" ? "/onboarding" : "/dashboard";

  const oauth = async (provider: "github" | "google") => {
    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${next}`,
        },
      });
      if (error) toast.error(`${provider}: ${error.message}`);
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

  return (
    <div className="grid grid-cols-2 gap-3">
      <Button variant="outline" onClick={() => oauth("github")}>
        <Github className="size-4" />
        GitHub
      </Button>
      <Button variant="outline" onClick={() => oauth("google")}>
        <GoogleIcon />
        Google
      </Button>
    </div>
  );
}
