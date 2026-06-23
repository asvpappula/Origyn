import type { Metadata } from "next";
import { AiProvidersClient } from "@/components/settings/ai-providers-client";

export const metadata: Metadata = { title: "AI Providers" };

export default function AiProvidersPage() {
  return <AiProvidersClient />;
}
