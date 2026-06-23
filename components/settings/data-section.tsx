"use client";

import * as React from "react";
import { Database, Download, Trash2, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useProjectsStore } from "@/lib/store/projects-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { Input } from "@/components/ui/input";

const FRAME = "rounded-2xl border border-white/[0.08] bg-card/60 p-5 sm:p-6";
const CONFIRM_PHRASE = "DELETE";

export function DataSection({ id }: { id?: string }) {
  const projects = useProjectsStore((s) => s.projects);
  const clearAll = useProjectsStore((s) => s.clearAll);
  const user = useAuthStore((s) => s.user);

  const [exporting, setExporting] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmText, setConfirmText] = React.useState("");
  const [clearing, setClearing] = React.useState(false);

  const count = projects.length;

  // REAL export: serialize the user's projects from the store and download them.
  const exportProjects = () => {
    setExporting(true);
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        source: "origyn",
        user: user ? { id: user.id, email: user.email } : null,
        count: projects.length,
        projects,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `origyn-projects-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(
        count === 0
          ? "Exported (no projects yet)"
          : `Exported ${count} project${count === 1 ? "" : "s"}`
      );
    } catch {
      toast.error("Could not export projects");
    } finally {
      setExporting(false);
    }
  };

  // REAL clear: wipes the local project store on this device. Honest scope —
  // this does NOT delete anything stored server-side.
  const clearLocal = () => {
    if (confirmText !== CONFIRM_PHRASE) return;
    setClearing(true);
    try {
      clearAll();
      setConfirmOpen(false);
      setConfirmText("");
      toast.success("Local project data cleared on this device");
    } finally {
      setClearing(false);
    }
  };

  return (
    <section id={id} className={FRAME}>
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-origin">
          <Database className="size-4" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Your data
          </h2>
          <p className="text-xs text-muted-foreground">
            Export a copy or clear local data on this device.
          </p>
        </div>
      </div>

      {/* Export — real */}
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">Export my projects</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Download all {count} of your project{count === 1 ? "" : "s"} as a
            JSON file. This is a genuine copy of what&apos;s in your workspace.
          </p>
        </div>
        <button
          onClick={exportProjects}
          disabled={exporting}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07] disabled:opacity-50"
        >
          {exporting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Export JSON
        </button>
      </div>

      {/* Clear local — real, typed confirmation, clearly scoped */}
      <div className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">
              Clear local project data
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Removes projects from this browser only. If you&apos;re signed in,
              data synced to your account is unaffected and will return on
              reload. Export first if you want a copy.
            </p>
          </div>
          {!confirmOpen && (
            <button
              onClick={() => setConfirmOpen(true)}
              disabled={count === 0}
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-danger/25 bg-danger/[0.06] px-3.5 text-sm font-medium text-danger transition-colors hover:bg-danger/[0.12] disabled:opacity-40"
            >
              <Trash2 className="size-4" />
              Clear
            </button>
          )}
        </div>

        {confirmOpen && (
          <div className="mt-3 rounded-xl border border-danger/20 bg-danger/[0.04] p-3.5">
            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <AlertTriangle className="mt-px size-3.5 shrink-0 text-danger" />
              <span>
                Type <code className="font-mono font-semibold text-foreground">{CONFIRM_PHRASE}</code>{" "}
                to clear {count} local project{count === 1 ? "" : "s"} on this
                device.
              </span>
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder={CONFIRM_PHRASE}
                autoFocus
                className="h-9 sm:max-w-[180px]"
                aria-label={`Type ${CONFIRM_PHRASE} to confirm`}
              />
              <div className="flex gap-2">
                <button
                  onClick={clearLocal}
                  disabled={confirmText !== CONFIRM_PHRASE || clearing}
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-destructive px-3.5 text-sm font-medium text-destructive-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  {clearing && <Loader2 className="size-4 animate-spin" />}
                  Clear data
                </button>
                <button
                  onClick={() => {
                    setConfirmOpen(false);
                    setConfirmText("");
                  }}
                  className="inline-flex h-9 items-center rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Account deletion — honest pointer, no fake deletion path */}
      <p className="mt-4 text-xs text-muted-foreground">
        Want to delete your whole account and server-side data? Self-serve
        deletion isn&apos;t available yet — use the Danger zone below to request
        it and we&apos;ll handle it within 48 hours.
      </p>
    </section>
  );
}
