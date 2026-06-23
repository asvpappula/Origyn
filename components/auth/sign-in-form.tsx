"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthField } from "@/components/auth/auth-field";
import { AuthButton } from "@/components/auth/auth-button";
import { AuthBanner } from "@/components/auth/auth-banner";
import { SocialButtons } from "@/components/auth/social-buttons";
import { useAuthStore } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const EMAIL_RE = /\S+@\S+\.\S+/;

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const signIn = useAuthStore((s) => s.signIn);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = React.useState<string | null>(
    params.get("error") === "auth"
      ? "Your session expired or that link was no longer valid. Please sign in again."
      : null
  );
  const [loading, setLoading] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next_errors: typeof errors = {};
    if (!EMAIL_RE.test(email)) next_errors.email = "Enter a valid email address.";
    if (!password) next_errors.password = "Enter your password.";
    setErrors(next_errors);
    if (Object.keys(next_errors).length) return;

    setFormError(null);
    setLoading(true);

    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setLoading(false);
        setFormError(
          /invalid login credentials/i.test(error.message)
            ? "That email and password don't match. Please try again."
            : error.message
        );
        return;
      }
      toast.success("Welcome back");
      router.push(next);
      router.refresh();
      return;
    }

    await new Promise((r) => setTimeout(r, 600));
    signIn(email);
    toast.success("Welcome back");
    router.push(next);
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to continue building."
      footer={
        <>
          New to Origyn?{" "}
          <Link
            href="/sign-up"
            className="font-medium text-foreground underline-offset-4 hover:text-origin hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <SocialButtons mode="sign-in" />

      {formError && (
        <div className="mb-4">
          <AuthBanner variant="error">{formError}</AuthBanner>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
          placeholder="Your password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((s) => ({ ...s, password: undefined }));
          }}
          error={errors.password}
          labelAction={
            <Link
              href="/forgot-password"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Forgot?
            </Link>
          }
        />
        <AuthButton type="submit" loading={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </AuthButton>
      </form>
    </AuthCard>
  );
}
