"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { HiringFlowSummary } from "@/types/hiring";

const stages = ["jd", "sourcing", "level1", "level2", "report"] as const;
const stageLabels: Record<string, string> = {
  jd: "JD analysis",
  sourcing: "Sourcing",
  level1: "Level 1",
  level2: "Level 2",
  report: "Final report",
  done: "Completed",
};

function stageIndex(stage: string) {
  if (stage === "done") return stages.length - 1;
  return Math.max(0, stages.indexOf(stage as (typeof stages)[number]));
}

function stageTone(stage: string) {
  if (stage === "done") return "bg-success-container text-on-success-container";
  if (stage === "sourcing") return "bg-[#DDE1FF] text-[#001356]";
  if (stage === "level1" || stage === "level2") return "bg-[#DDE1FF] text-[#001356]";
  if (stage === "report") return "bg-warning-container text-on-warning-container";
  return "bg-surface-container text-on-surface-variant";
}

export function RequisitionGrid({ flows, emptyMessage }: { flows: HiringFlowSummary[]; emptyMessage?: string }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const counts = {
    all: flows.length,
    level1: flows.filter((flow) => flow.current_stage === "level1").length,
    sourcing: flows.filter((flow) => flow.current_stage === "sourcing").length,
    other: flows.filter((flow) => !["level1", "sourcing"].includes(flow.current_stage)).length,
  };
  const visible = useMemo(() => flows.filter((flow) => {
    const matchesQuery = flow.title.toLowerCase().includes(search.trim().toLowerCase());
    const matchesFilter = filter === "all" ||
      (filter === "other" ? !["level1", "sourcing"].includes(flow.current_stage) : flow.current_stage === filter);
    return matchesQuery && matchesFilter;
  }), [flows, search, filter]);

  const filters: [string, string][] = [["all", `All (${counts.all})`]];
  if (counts.level1) filters.push(["level1", `Level 1 (${counts.level1})`]);
  if (counts.sourcing) filters.push(["sourcing", `Sourcing (${counts.sourcing})`]);
  if (counts.other) filters.push(["other", `Other (${counts.other})`]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-muted p-1" role="group" aria-label="Filter requisitions by stage">
          {filters.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${filter === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full xl:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search requisitions" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search roles..." className="h-10 rounded-full border-border bg-muted pl-9" />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-12 text-center text-sm text-muted-foreground">
          {flows.length ? "No requisitions match your search." : emptyMessage || "No requisitions yet. Create a role to start sourcing."}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((flow) => {
            const index = stageIndex(flow.current_stage);
            const progress = Math.round(((index + 1) / stages.length) * 100);
            const reqNumber = flow.jd_id.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase();
            return (
              <Link key={flow.jd_id} href={`/hiring/${flow.jd_id}`} className="group h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2">
                <article className="flex h-full flex-col justify-between gap-5 rounded-xl border border-border bg-white p-5 transition-colors duration-150 group-hover:border-brand-blue/50 sm:p-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">REQ-{reqNumber}</span>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${stageTone(flow.current_stage)}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                        {stageLabels[flow.current_stage] || flow.current_stage}
                      </span>
                    </div>

                    <div className="min-h-[52px]">
                      <h3 className="font-headline text-lg font-bold leading-snug text-foreground">{flow.title}</h3>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-muted-foreground">Stage {index + 1} of {stages.length}</span>
                        <span className="font-mono tabular-nums text-brand-blue">{progress}%</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1" aria-hidden="true">
                        {stages.map((stage, stageNumber) => (
                          <span key={stage} className={`h-1.5 rounded-full ${stageNumber <= index ? "bg-brand-blue" : "bg-[#EEF1F6]"}`} />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-muted/70 p-3">
                      {[
                        { label: "Pool", value: flow.candidate_count },
                        { label: "Level 1", value: flow.stage_summary.level1_done },
                        { label: "Level 2", value: flow.stage_summary.level2_done },
                      ].map((metric) => (
                        <div key={metric.label} className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-muted-foreground">{metric.label}</span>
                          <span className="font-mono text-sm font-medium tabular-nums text-foreground">{String(metric.value).padStart(2, "0")}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {new Date(flow.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue">
                        Open pipeline <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
