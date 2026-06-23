"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthField } from "@/components/auth/auth-field";
import { AuthButton } from "@/components/auth/auth-button";
import { AuthBanner } from "@/components/auth/auth-banner";
import { SocialButtons } from "@/components/auth/social-buttons";
import { useAuthStore } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const EMAIL_RE = /\S+@\S+\.\S+/;

export function SignUpForm() {
  const router = useRouter();
  const signUp = useAuthStore((s) => s.signUp);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next_errors: typeof errors = {};
    if (!EMAIL_RE.test(email)) next_errors.email = "Enter a valid email address.";
    if (password.length < 8) next_errors.password = "Use at least 8 characters.";
    setErrors(next_errors);
    if (Object.keys(next_errors).length) return;

    setFormError(null);
    setLoading(true);

    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });
      if (error) {
        setLoading(false);
        setFormError(error.message);
        return;
      }
      if (data.session) {
        toast.success("Account created");
        router.push("/onboarding");
        return;
      }
      // Email confirmation required.
      setLoading(false);
      setSent(true);
      return;
    }

    // Mock fallback (no Supabase configured).
    await new Promise((r) => setTimeout(r, 650));
    signUp(email, name || undefined);
    toast.success("Account created");
    router.push("/onboarding");
  };

  if (sent) {
    return (
      <AuthCard
        title="Check your email"
        subtitle={
          <>
            We sent a confirmation link to{" "}
            <span className="font-medium text-foreground">{email}</span>. Click it
            to finish creating your workspace.
          </>
        }
        footer={
          <>
            Wrong address?{" "}
            <button
              type="button"
              onClick={() => setSent(false)}
              className="font-medium text-foreground underline-offset-4 hover:text-origin hover:underline"
            >
              Use a different email
            </button>
          </>
        }
      >
        <div className="flex justify-center py-2">
          <div className="grid size-14 place-items-center rounded-2xl border border-origin/30 bg-origin/10 text-origin">
            <MailCheck className="size-7" strokeWidth={1.5} />
          </div>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          The link expires in an hour. Check your spam folder if it doesn&apos;t
          arrive soon.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your workspace"
      subtitle="Start turning your idea into real software."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-foreground underline-offset-4 hover:text-origin hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SocialButtons mode="sign-up" />

      {formError && (
        <div className="mb-4">
          <AuthBanner variant="error">{formError}</AuthBanner>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <AuthField
          id="name"
          label="Name"
          placeholder="Ada Founder"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <AuthField
          id="email"
          label="Email"
          type="email"
          placeholder="you@startup.com"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((s) => ({ ...s, email: undefined }));
          }}
          error={errors.email}
        />
        <AuthField
          id="password"
          label="Password"
          password
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((s) => ({ ...s, password: undefined }));
          }}
          error={errors.password}
        />
        <AuthButton type="submit" loading={loading}>
          {loading ? "Creating account…" : "Create account"}
        </AuthButton>
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          By continuing you agree to our Terms and Privacy Policy.
        </p>
      </form>
    </AuthCard>
  );
}
