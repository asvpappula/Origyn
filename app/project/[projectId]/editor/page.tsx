import type { Metadata } from "next";
import { EditorWorkspace } from "@/components/editor/editor-workspace";

export const metadata: Metadata = { title: "Editor" };

export default async function EditorPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <EditorWorkspace projectId={projectId} />;
}
