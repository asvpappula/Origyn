import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AmbientBackground } from "@/components/visual/ambient-background";
import { ScoreRing } from "@/components/visual/score-ring";
import { Badge } from "@/components/ui/badge";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border p-10 lg:flex">
        <AmbientBackground />
        <Link
          href="/"
          className="relative w-fit rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo />
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-display-sm font-semibold text-gradient">
            From idea to{" "}
            <span className="font-serif italic text-gradient-origin">
              shipped
            </span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            Generate a beautiful app, edit it live, and prove it&apos;s ready —
            all in one premium workspace.
          </p>

          <div className="glass mt-8 rounded-xl p-5 shadow-elevated">
            <div className="flex items-center gap-4">
              <ScoreRing value={92} size={84} stroke={8} label="Ready" />
              <div>
                <Badge variant="success">
                  <Check className="size-3" /> Verified
                </Badge>
                <p className="mt-2 text-sm text-foreground">
                  Your app, production-ready
                </p>
                <p className="text-xs text-muted-foreground">
                  Auth · payments · security · a11y
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-muted-foreground">
          Your code, your accounts, no lock-in.
        </p>
      </div>

      {/* Form panel */}
      <div className="relative flex items-center justify-center p-6">
        <Link
          href="/"
          className="absolute left-6 top-6 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Logo />
        </Link>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
