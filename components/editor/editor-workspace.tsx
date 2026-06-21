"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useEditorStore } from "@/lib/store/editor-store";
import { useProjectsStore } from "@/lib/store/projects-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { scaffoldProject } from "@/lib/generate/scaffold";
import { EditorTopbar } from "@/components/editor/editor-topbar";
import { LeftPanel } from "@/components/editor/left-panel";
import { EditorPreview } from "@/components/editor/editor-preview";
import { LogsBar } from "@/components/editor/logs-bar";
import { RightRail, type PanelId } from "@/components/editor/right-rail";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

function FullLoader() {
  return (
    <div className="grid h-dvh place-items-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Logo />
        <Loader2 className="size-4 animate-spin" />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="grid h-dvh place-items-center px-6 text-center">
      <div>
        <Logo className="mx-auto mb-4" />
        <h1 className="text-lg font-semibold text-foreground">Project not found</h1>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          This project doesn&apos;t exist or was deleted.
        </p>
        <Button asChild className="mt-5">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}

export function EditorWorkspace({ projectId }: { projectId: string }) {
  const authReady = useAuthStore((s) => s.authReady);
  const dataReady = useAuthStore((s) => s.dataReady);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const ready = authReady && dataReady;
  const project = useProjectsStore((s) => s.getProject(projectId));
  const seedIfEmpty = useProjectsStore((s) => s.seedIfEmpty);
  const hasDoc = useEditorStore((s) => !!s.docs[projectId]);
  const createDoc = useEditorStore((s) => s.createDoc);
  const loadProject = useEditorStore((s) => s.loadProject);
  const activeProjectId = useEditorStore((s) => s.activeProjectId);
  const [panel, setPanel] = React.useState<PanelId>("ai");

  // Seed demo projects only in local mode; real accounts start clean.
  React.useEffect(() => {
    if (ready && !isSupabaseConfigured()) seedIfEmpty();
  }, [ready, seedIfEmpty]);

  React.useEffect(() => {
    if (ready && !user) router.replace("/sign-in");
  }, [ready, user, router]);

  // Ensure a doc exists (demo projects have none), then load.
  React.useEffect(() => {
    if (!ready || !project) return;
    if (!hasDoc) {
      const scaffold = scaffoldProject(projectId, {
        name: project.name,
        appType: project.appType,
        stylePackId: project.stylePackId,
        plan: project.plan,
      });
      createDoc(projectId, scaffold);
    }
    loadProject(projectId);
  }, [ready, project, hasDoc, projectId, createDoc, loadProject]);

  if (!ready) return <FullLoader />;
  if (!user) return <FullLoader />;
  if (!project) return <NotFound />;
  if (activeProjectId !== projectId) return <FullLoader />;

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <EditorTopbar projectName={project.name} onOpenPanel={setPanel} />
      <PanelGroup direction="horizontal" className="flex-1">
        <Panel defaultSize={18} minSize={13} maxSize={26}>
          <LeftPanel />
        </Panel>
        <PanelResizeHandle className="w-px bg-border transition-colors hover:bg-origin/50 data-[resize-handle-state=drag]:bg-origin" />
        <Panel defaultSize={56} minSize={30}>
          <div className="flex h-full flex-col">
            <div className="min-h-0 flex-1">
              <EditorPreview />
            </div>
            <LogsBar />
          </div>
        </Panel>
        <PanelResizeHandle className="w-px bg-border transition-colors hover:bg-origin/50 data-[resize-handle-state=drag]:bg-origin" />
        <Panel defaultSize={26} minSize={20} maxSize={40}>
          <RightRail active={panel} setActive={setPanel} projectId={projectId} />
        </Panel>
      </PanelGroup>
    </div>
  );
}
