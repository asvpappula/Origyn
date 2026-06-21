"use client";

import Link from "next/link";
import { Search, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/lib/types";

export type DashboardFilter = "all" | ProjectStatus;

const filters: { id: DashboardFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ready", label: "Ready" },
  { id: "generating", label: "Generating" },
  { id: "deployed", label: "Deployed" },
  { id: "draft", label: "Draft" },
];

export function DashboardToolbar({
  query,
  onQuery,
  filter,
  onFilter,
  count,
  userName,
}: {
  query: string;
  onQuery: (v: string) => void;
  filter: DashboardFilter;
  onFilter: (f: DashboardFilter) => void;
  count: number;
  userName?: string;
}) {
  return (
    <div className="mb-6 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {userName ? `Welcome back, ${userName.split(" ")[0]}` : "Your projects"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {count} {count === 1 ? "project" : "projects"}
          </p>
        </div>
        <Button asChild className="w-fit">
          <Link href="/new">
            <Plus className="size-4" />
            New project
          </Link>
        </Button>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search projects"
            className="pl-9"
            aria-label="Search projects"
          />
        </div>
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg border border-border bg-muted/40 p-1">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => onFilter(f.id)}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filter === f.id
                  ? "bg-background text-foreground shadow-soft"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
