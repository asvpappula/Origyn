import type { Metadata } from "next";
import { UsageClient } from "@/components/billing/usage-client";

export const metadata: Metadata = {
  title: "Usage",
  description: "Track your AI credit usage for the current billing period.",
};

export default function UsagePage() {
  return <UsageClient />;
}
