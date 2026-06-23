import * as React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/** The centered auth composition. Pass a page-specific `support` module to get
 *  the two-column layout (module left, form right); omit it for a single
 *  centered card (used by transactional pages like forgot/reset password). */
export function AuthShell({
  support,
  children,
}: {
  support?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-12 sm:px-6">
      {/* Unified backdrop behind the whole composition */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid mask-radial absolute inset-0 opacity-[0.28]" />
        <div className="absolute left-1/2 top-1/2 h-[42rem] w-[64rem] max-w-[120vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-origin/[0.06] blur-[170px]" />
        <div className="absolute left-1/2 top-[6%] h-72 w-[40rem] max-w-[110vw] -translate-x-1/2 rounded-full bg-origin/10 blur-[150px]" />
      </div>

      {/* Corner logo — page corner on mobile, or always when there's no support column */}
      <Link
        href="/"
        className={cn(
          "absolute left-5 top-6 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:left-6",
          support && "lg:hidden"
        )}
      >
        <Logo />
      </Link>

      {support ? (
        <div className="relative grid w-full max-w-4xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <section className="hidden flex-col lg:flex">
            <Link
              href="/"
              className="w-fit rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Logo />
            </Link>
            <div className="mt-9">{support}</div>
          </section>
          <FormColumn>{children}</FormColumn>
        </div>
      ) : (
        <FormColumn className="relative">{children}</FormColumn>
      )}
    </main>
  );
}

function FormColumn({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("w-full", className)}>
      <div className="mx-auto w-full max-w-[26rem]">
        {children}
        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3" strokeWidth={1.5} />
          Secure, encrypted sign-in · Your projects stay private
        </p>
      </div>
    </section>
  );
}
