import type { Metadata } from "next";
import { LaunchPassportClient } from "@/components/passport/launch-passport-client";

export const metadata: Metadata = {
  title: "Launch Passport",
  description:
    "An honest, evidence-backed production-readiness report proving whether your project can ship.",
};

export default function LaunchPassportPage() {
  return <LaunchPassportClient />;
}
