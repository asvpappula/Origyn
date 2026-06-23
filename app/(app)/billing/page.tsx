import type { Metadata } from "next";
import { BillingClient } from "@/components/billing/billing-client";

export const metadata: Metadata = {
  title: "Billing",
  description: "Manage your Origyn plan, AI credits, and payment method.",
};

export default function BillingPage() {
  return <BillingClient />;
}
