import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Clock, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Action = { label: string; href: string; primary?: boolean; external?: boolean };

/**
 * Reusable, premium placeholder for routes that are intentionally not built yet
 * ("coming soon") or that need configuration ("needs setup"). Never a broken
 * route — always real navigation out to a working area.
 */
export function ComingSoon({
  title,
  description,
  icon: Icon,
  eyebrow,
  status = "coming_soon",
  actions = [],
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  eyebrow?: string;
  status?: "coming_soon" | "needs_setup";
  actions?: Action[];
}) {
  const Glyph = Icon ?? (status === "needs_setup" ? Wrench : Clock);
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-5 grid size-14 place-items-center rounded-2xl border border-border bg-card shadow-soft">
        <Glyph className="size-6 text-origin" strokeWidth={1.75} />
      </div>
      {eyebrow ? (
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {eyebrow}
        </p>
      ) : null}
      <div className="mb-3">
        <Badge variant={status === "needs_setup" ? "warning" : "muted"}>
          {status === "needs_setup" ? "Needs setup" : "Coming soon"}
        </Badge>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {actions.length > 0 ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actions.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              target={a.external ? "_blank" : undefined}
              rel={a.external ? "noopener noreferrer" : undefined}
              className={cn(
                "inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                a.primary
                  ? "bg-origin text-origin-foreground hover:shadow-glow"
                  : "border border-border text-foreground hover:bg-secondary"
              )}
            >
              {a.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
