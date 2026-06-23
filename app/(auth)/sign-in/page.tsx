import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { WorkspaceSnapshot } from "@/components/auth/workspace-snapshot";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthShell support={<WorkspaceSnapshot />}>
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
