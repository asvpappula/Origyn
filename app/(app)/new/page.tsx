import type { Metadata } from "next";
import { NewProjectFlow } from "@/components/new-project/new-project-flow";

export const metadata: Metadata = { title: "New project" };

export default function NewProjectPage() {
  return <NewProjectFlow />;
}
