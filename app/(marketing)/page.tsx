import { Hero } from "@/components/landing/hero";
import { ProofStrip } from "@/components/landing/proof-strip";
import { HowItWorks } from "@/components/landing/how-it-works";
import { EditorShowcase } from "@/components/landing/editor-showcase";
import { ClickToEdit } from "@/components/landing/click-to-edit";
import { Manifesto } from "@/components/landing/manifesto";
import { Readiness } from "@/components/landing/readiness";
import { Security } from "@/components/landing/security";
import { Testimonials } from "@/components/landing/testimonials";
import { FinalCta } from "@/components/landing/final-cta";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <ProofStrip />
      <HowItWorks />
      <EditorShowcase />
      <ClickToEdit />
      <Manifesto />
      <Readiness />
      <Security />
      <Testimonials />
      <FinalCta />
    </>
  );
}
