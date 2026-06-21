import { LandingNav } from "@/components/shell/landing-nav";
import { LandingFooter } from "@/components/shell/landing-footer";
import { AuroraBackground } from "@/components/landing/fx/aurora-background";
import { MotionProvider } from "@/components/landing/fx/motion-provider";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionProvider>
      <div className="relative flex min-h-dvh flex-col">
        <AuroraBackground />
        <LandingNav />
        <main className="flex-1 pt-20 md:pt-24">{children}</main>
        <LandingFooter />
      </div>
    </MotionProvider>
  );
}
