"use client";

import { useEffect, useState } from "react";
import { RequisitionGrid } from "@/components/hiring/requisition-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { PageSkeleton } from "@/components/shared/loading-skeleton";
import { listHiringFlows } from "@/lib/api/hiring";
import { BriefcaseBusiness } from "lucide-react";
import { toast } from "sonner";
import type { HiringFlowSummary } from "@/types/hiring";

export default function HiringPage() {
  const [items, setItems] = useState<HiringFlowSummary[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () => listHiringFlows()
      .then((rows) => { if (!cancelled) setItems(rows); })
      .catch(() => {
        if (cancelled) return;
        toast.error("Failed to load hiring requisitions");
        setItems((prev) => prev ?? []);
      });
    load();
    const timer = setInterval(load, 10000);
    return () => { cancelled = true; clearInterval(timer); };
  }, []);

  if (items === null) return <PageSkeleton />;

  const active = items.filter((item) => item.current_stage !== "done").length;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            <BriefcaseBusiness className="h-3.5 w-3.5" /> Hiring workspace
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-[38px]">Requisitions</h1>
          <p className="mt-2 text-sm text-muted-foreground">Review role progress from sourcing through final assessment.</p>
        </div>
        <div className="rounded-full border border-border bg-muted px-3 py-1.5 font-mono text-xs tabular-nums text-muted-foreground">
          {active} active · {items.length} total
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No roles yet" description="Create a requisition to start sourcing and screening candidates." />
      ) : (
        <RequisitionGrid flows={items} />
      )}
    </div>
  );
}
