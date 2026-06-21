"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import { useActiveDoc, useCurrentPage } from "@/lib/store/editor-selectors";
import { DeviceFrame } from "@/components/editor/preview/device-frame";
import { Canvas } from "@/components/editor/preview/canvas";

export function EditorPreview() {
  const doc = useActiveDoc();
  const page = useCurrentPage();
  const device = useEditorStore((s) => s.device);
  const zoom = useEditorStore((s) => s.zoom);
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId);
  const select = useEditorStore((s) => s.select);

  if (!doc) return null;
  return (
    <DeviceFrame device={device} zoom={zoom}>
      <Canvas
        page={page}
        theme={doc.theme}
        selectedNodeId={selectedNodeId}
        onSelect={select}
      />
    </DeviceFrame>
  );
}
