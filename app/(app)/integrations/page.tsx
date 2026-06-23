import type { Metadata } from "next";
import { IntegrationsClient } from "@/components/settings/integrations-client";

export const metadata: Metadata = { title: "Integrations" };

export default function IntegrationsPage() {
  return <IntegrationsClient />;
}
