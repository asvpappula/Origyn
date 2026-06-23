import type { Metadata } from "next";
import { ConnectorHealthClient } from "@/components/connectors/connector-health-client";

export const metadata: Metadata = {
  title: "Connector Health",
  description:
    "One real view of every connected service — live status, test connection, missing env vars, and setup help.",
};

export default function ConnectorsPage() {
  return <ConnectorHealthClient />;
}
