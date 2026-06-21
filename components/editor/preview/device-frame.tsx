"use client";

import * as React from "react";
import type { Device } from "@/lib/store/editor-store";

const widths: Record<Device, number> = {
  desktop: 1280,
  tablet: 834,
  mobile: 390,
};

export function DeviceFrame({
  device,
  zoom,
  children,
}: {
  device: Device;
  zoom: number;
  children: React.ReactNode;
}) {
  const w = widths[device];
  return (
    <div className="bg-grid flex min-h-full w-full justify-center overflow-auto p-6">
      <div
        className="h-fit"
        style={{ width: w, zoom }}
        // `zoom` scales both layout and paint, so the scroll area sizes correctly.
      >
        <div className="overflow-hidden rounded-xl border border-border shadow-elevated">
          {children}
        </div>
      </div>
    </div>
  );
}
