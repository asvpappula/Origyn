import type { Metadata } from "next";
import { Activity } from "lucide-react";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = {
  title: "Activity",
  description:
    "A timeline of builds, deploys, connector tests, and team actions — coming soon.",
};

export default function ActivityPage() {
  return (
    <ComingSoon
      status="coming_soon"
      icon={Activity}
      eyebrow="Activity"
      title="Activity feed"
      description="A timeline of builds, deploys, connector tests, and team actions is coming soon."
      actions={[
        { label: "Go to dashboard", href: "/dashboard", primary: true },
        { label: "Connector health", href: "/connectors" },
      ]}
    />
  );
}
