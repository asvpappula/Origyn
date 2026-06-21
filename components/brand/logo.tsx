import { cn } from "@/lib/utils";

/** The Origyn mark: an "origin" aperture — a faint full ring, an emerald
 *  growth-arc, and a seed core. Uses currentColor for the ring so it adapts. */
export function OrigynMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label="Origyn"
      className={cn("size-7 text-muted-foreground", className)}
    >
      <circle
        cx="16"
        cy="16"
        r="12"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="2"
      />
      <path
        d="M16 4a12 12 0 0 1 0 24"
        stroke="hsl(var(--origin))"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="3.4" fill="hsl(var(--origin))" />
    </svg>
  );
}

export function Logo({
  className,
  showWord = true,
}: {
  className?: string;
  showWord?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <OrigynMark className="size-6 text-foreground" />
      {showWord && (
        <span className="text-[1.05rem] font-semibold tracking-tight text-foreground">
          Origyn
        </span>
      )}
    </span>
  );
}
