"use client";

import * as React from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthField } from "@/components/auth/auth-field";
import { AuthButton } from "@/components/auth/auth-button";
import { AuthBanner } from "@/components/auth/auth-banner";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const EMAIL_RE = /\S+@\S+\.\S+/;

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError(undefined);
    setFormError(null);
    setLoading(true);

    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      setLoading(false);
      if (error) {
        setFormError(error.message);
        return;
      }
      setSent(true);
      return;
    }

    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    setSent(true);
  };

  if (sent) {
    return (
      <AuthCard
        title="Check your email"
        subtitle={
          <>
            If an account exists for{" "}
            <span className="font-medium text-foreground">{email}</span>, a
            password reset link is on its way.
          </>
        }
        footer={
          <Link
            href="/sign-in"
            className="font-medium text-foreground underline-offset-4 hover:text-origin hover:underline"
          >
            Back to sign in
          </Link>
        }
      >
        <div className="flex justify-center py-2">
          <div className="grid size-14 place-items-center rounded-2xl border border-origin/30 bg-origin/10 text-origin">
            <MailCheck className="size-7" strokeWidth={1.5} />
          </div>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Didn&apos;t get it? Check your spam folder, or{" "}
          <button
            type="button"
            onClick={() => setSent(false)}
            className="font-medium text-foreground underline-offset-4 hover:text-origin hover:underline"
          >
            try another email
          </button>
          .
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email and we'll send you a secure reset link."
      footer={
        <>
          Remembered it?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-foreground underline-offset-4 hover:text-origin hover:underline"
          >
            Back to sign in
          </Link>
        </>
      }
    >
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
            if (error) setError(undefined);
          }}
          error={error}
        />
        <AuthButton type="submit" loading={loading}>
          {loading ? "Sending link…" : "Send reset link"}
        </AuthButton>
      </form>
    </AuthCard>
  );
}
