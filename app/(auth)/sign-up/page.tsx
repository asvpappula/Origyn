import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { GettingStartedChecklist } from "@/components/auth/getting-started-checklist";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <AuthShell support={<GettingStartedChecklist />}>
      <SignUpForm />
    </AuthShell>
  );
}
