"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthField } from "@/components/auth/auth-field";
import { AuthButton } from "@/components/auth/auth-button";
import { AuthBanner } from "@/components/auth/auth-banner";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [errors, setErrors] = React.useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next_errors: typeof errors = {};
    if (password.length < 8) next_errors.password = "Use at least 8 characters.";
    if (confirm !== password) next_errors.confirm = "Passwords don't match.";
    setErrors(next_errors);
    if (Object.keys(next_errors).length) return;

    setFormError(null);
    setLoading(true);

    if (isSupabaseConfigured()) {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setLoading(false);
        setFormError(
          /session|auth/i.test(error.message)
            ? "This reset link has expired. Request a new one from the sign-in page."
            : error.message
        );
        return;
      }
      setDone(true);
      toast.success("Password updated");
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1000);
      return;
    }

    await new Promise((r) => setTimeout(r, 600));
    setDone(true);
    toast.success("Password updated");
    setTimeout(() => router.push("/sign-in"), 1000);
  };

  if (done) {
    return (
      <AuthCard
        title="Password updated"
        subtitle="You're all set. Taking you to your workspace…"
      >
        <div className="flex justify-center py-2">
          <div className="grid size-14 place-items-center rounded-2xl border border-success/30 bg-success/10 text-success">
            <CheckCircle2 className="size-7" strokeWidth={1.5} />
          </div>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Set a new password"
      subtitle="Choose a strong password to secure your account."
      footer={
        <Link
          href="/sign-in"
          className="font-medium text-foreground underline-offset-4 hover:text-origin hover:underline"
        >
          Back to sign in
        </Link>
      }
    >
      {formError && (
        <div className="mb-4">
          <AuthBanner variant="error">{formError}</AuthBanner>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <AuthField
          id="password"
          label="New password"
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
        <AuthField
          id="confirm"
          label="Confirm password"
          password
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            if (errors.confirm) setErrors((s) => ({ ...s, confirm: undefined }));
          }}
          error={errors.confirm}
        />
        <AuthButton type="submit" loading={loading}>
          {loading ? "Updating…" : "Update password"}
        </AuthButton>
      </form>
    </AuthCard>
  );
}
