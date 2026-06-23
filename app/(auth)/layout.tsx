import { MotionProvider } from "@/components/landing/fx/motion-provider";

/** Auth pages share the motion/reduced-motion context. Each page composes its
 *  own <AuthShell> with a page-specific support module, so the layout stays
 *  thin and nothing is duplicated here. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MotionProvider>{children}</MotionProvider>;
}
