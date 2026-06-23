"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface AuthFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  /** Optional element on the right of the label row (e.g. a "Forgot?" link). */
  labelAction?: React.ReactNode;
  /** Renders a show/hide visibility toggle and manages the input type. */
  password?: boolean;
}

/** A labeled auth input with inline validation: emerald focus ring, a danger
 *  state wired to the message via aria-describedby, and an optional password
 *  visibility toggle. h-11 for comfortable thumb targets on mobile. */
export function AuthField({
  id,
  label,
  error,
  labelAction,
  password,
  className,
  type,
  ...props
}: AuthFieldProps) {
  const [show, setShow] = React.useState(false);
  const inputType = password ? (show ? "text" : "password") : type;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          id={id}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "h-11 w-full rounded-xl border bg-background/40 px-3.5 text-sm text-foreground shadow-sm outline-none transition-[border-color,box-shadow] duration-200",
            "placeholder:text-muted-foreground/70",
            "focus-visible:ring-2 focus-visible:ring-offset-0",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error
              ? "border-danger/60 focus-visible:border-danger focus-visible:ring-danger/25"
              : "border-input focus-visible:border-origin/70 focus-visible:ring-origin/25",
            password && "pr-11",
            className
          )}
          {...props}
        />
        {password && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-xs leading-relaxed text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
