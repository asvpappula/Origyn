import * as React from "react";

/** The polished container every auth form sits in: a bezelled card with a
 *  reliable CSS fade-up entrance (respects reduced motion), a header, and an
 *  optional footer rendered below the card. */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="animate-fade-up motion-reduce:animate-none">
      <div className="rounded-[1.5rem] border border-white/[0.08] bg-card/80 p-6 shadow-elevated sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        )}
        <div className="mt-6">{children}</div>
      </div>
      {footer && (
        <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
      )}
    </div>
  );
}
