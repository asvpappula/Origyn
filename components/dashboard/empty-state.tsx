import Link from "next/link";
import { Sparkles, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardEmptyState() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-dashed border-border bg-card/40 px-6 py-20 text-center">
      <div className="bg-grid mask-radial absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-md">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl border border-origin/30 bg-origin/10 text-origin">
          <Sparkles className="size-6" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">
          Start your first project
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Describe a business idea and watch Origyn turn it into a beautiful,
          production-ready app you can edit live.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/new">
            <Plus className="size-4" />
            New project
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-2xl border border-border bg-card/40 px-6 py-16 text-center">
      <h3 className="text-base font-semibold text-foreground">No matches</h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
        No projects match your search or filter.
      </p>
      <Button variant="outline" size="sm" className="mt-5" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  );
}
