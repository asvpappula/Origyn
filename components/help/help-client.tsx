"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useTourStore } from "@/lib/store/tour-store";

/**
 * Restart-tour control for the Help page. Resets the persisted product-tour
 * state and sends the user to the dashboard, where the tour auto-starts.
 */
export function RestartTourButton() {
  const router = useRouter();
  const restartTour = useTourStore((s) => s.restartTour);

  const onRestart = () => {
    restartTour();
    toast.success("Product tour restarted", {
      description: "We'll walk you through Origyn again from the dashboard.",
    });
    router.push("/dashboard");
  };

  return (
    <button
      onClick={onRestart}
      className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.07]"
    >
      <RotateCcw className="size-4" strokeWidth={1.75} />
      Restart product tour
    </button>
  );
}
