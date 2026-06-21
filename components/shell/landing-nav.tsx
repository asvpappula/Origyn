"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { MagneticButton } from "@/components/landing/fx/magnetic-button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/#how", label: "How it works" },
  { href: "/#editor", label: "Editor" },
  { href: "/#readiness", label: "Readiness" },
  { href: "/pricing", label: "Pricing" },
];

export function LandingNav() {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4">
        <motion.nav
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
          className={cn(
            "flex w-full max-w-3xl items-center justify-between gap-4 rounded-full border py-2 pl-2.5 pr-2 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
            scrolled
              ? "border-white/10 bg-background/70 shadow-elevated"
              : "border-white/[0.06] bg-background/30"
          )}
        >
          <Link
            href="/"
            className="flex items-center rounded-full pl-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo />
          </Link>

          <div className="hidden items-center gap-0.5 md:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="group relative rounded-full px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
                <span className="absolute inset-x-3.5 bottom-0.5 h-px origin-left scale-x-0 bg-origin/70 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-x-100" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <Link
              href="/sign-in"
              className="hidden rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              Sign in
            </Link>
            <MagneticButton href="/sign-up" className="hidden sm:inline-flex">
              Start free
            </MagneticButton>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="relative grid size-9 place-items-center rounded-full text-foreground md:hidden"
            >
              <span
                className={cn(
                  "absolute h-px w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                  open ? "rotate-45" : "-translate-y-[3px]"
                )}
              />
              <span
                className={cn(
                  "absolute h-px w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                  open ? "-rotate-45" : "translate-y-[3px]"
                )}
              />
            </button>
          </div>
        </motion.nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-30 bg-background/90 backdrop-blur-2xl md:hidden"
          >
            <div className="flex h-full flex-col items-center justify-center gap-7">
              {links.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.08 + i * 0.06, ease: [0.32, 0.72, 0, 1] }}
                  className="text-2xl font-medium text-foreground"
                >
                  {l.label}
                </motion.a>
              ))}
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.34 }}
                className="mt-4 flex flex-col items-center gap-4"
              >
                <MagneticButton href="/sign-up" size="lg">
                  Start free
                </MagneticButton>
                <Link
                  href="/sign-in"
                  onClick={() => setOpen(false)}
                  className="text-sm text-muted-foreground"
                >
                  Sign in
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
