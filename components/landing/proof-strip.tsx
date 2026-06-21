import { Marquee } from "@/components/landing/fx/marquee";
import { Appear } from "@/components/landing/fx/appear";

const stack = [
  "Next.js",
  "Supabase",
  "Stripe",
  "Vercel",
  "GitHub",
  "Postgres",
  "Tailwind",
  "Resend",
  "Anthropic",
  "PostHog",
];

export function ProofStrip() {
  return (
    <section className="py-14 md:py-20">
      <Appear className="container mb-9 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Built on the tools you already trust
        </p>
      </Appear>
      <Marquee>
        {stack.map((name) => (
          <span
            key={name}
            className="text-lg font-semibold tracking-tight text-muted-foreground/50 transition-colors duration-300 hover:text-foreground"
          >
            {name}
          </span>
        ))}
      </Marquee>
    </section>
  );
}
