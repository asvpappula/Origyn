import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { MagneticButton } from "@/components/landing/fx/magnetic-button";

const columns: { title: string; links: [string, string][] }[] = [
  {
    title: "Product",
    links: [
      ["Editor", "/#editor"],
      ["Readiness", "/#readiness"],
      ["Pricing", "/pricing"],
      ["Start free", "/sign-up"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About", "#"],
      ["Blog", "#"],
      ["Careers", "#"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Privacy", "#"],
      ["Terms", "#"],
      ["Security", "/#security"],
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="relative mt-16 border-t border-white/[0.06]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-origin/40 to-transparent"
      />
      <div className="container py-16">
        <div className="grid gap-12 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Turn your idea into a secure app you can actually ship, from the
              first sentence to a live product.
            </p>
            <MagneticButton href="/sign-up" className="mt-6">
              Start building
            </MagneticButton>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="mb-3.5 text-sm font-medium text-foreground">
                {col.title}
              </p>
              <ul className="space-y-2.5">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row">
          <p className="font-mono text-xs text-muted-foreground">
            © {new Date().getFullYear()} Origyn
          </p>
          <p className="text-xs text-muted-foreground">
            Your code, your accounts, no lock-in.
          </p>
        </div>
      </div>
    </footer>
  );
}
