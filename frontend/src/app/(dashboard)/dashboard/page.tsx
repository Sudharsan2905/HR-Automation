"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RequisitionGrid } from "@/components/hiring/requisition-grid";
import { PageSkeleton } from "@/components/shared/loading-skeleton";
import { listHiringFlows } from "@/lib/api/hiring";
import { BriefcaseBusiness, CheckCircle2, Mic, Users } from "lucide-react";
import { toast } from "sonner";
import type { HiringFlowSummary } from "@/types/hiring";

const PIPELINE_STAGES = [
  { key: "jd", label: "JD review", color: "bg-[#AAB4BD]" },
  { key: "sourcing", label: "Sourcing", color: "bg-brand-blue" },
  { key: "level1", label: "Level 1", color: "bg-primary" },
  { key: "level2", label: "Level 2", color: "bg-[#6B80B7]" },
  { key: "report", label: "Reporting", color: "bg-warning" },
  { key: "done", label: "Complete", color: "bg-success" },
];

export default function DashboardPage() {
  const [flows, setFlows] = useState<HiringFlowSummary[] | null>(null);

  useEffect(() => {
    listHiringFlows()
      .then(setFlows)
      .catch(() => {
        toast.error("Failed to load dashboard");
        setFlows([]);
      });
  }, []);

  if (!flows) return <PageSkeleton />;

  const stageCounts = Object.fromEntries(PIPELINE_STAGES.map(({ key }) => [key, flows.filter((flow) => flow.current_stage === key).length]));
  const total = flows.length;
  const complete = stageCounts.done || 0;
  const openRoles = total - complete;
  const candidateTotal = flows.reduce((sum, flow) => sum + flow.candidate_count, 0);
  const level1Total = flows.reduce((sum, flow) => sum + flow.stage_summary.level1_done, 0);
  const level2Total = flows.reduce((sum, flow) => sum + flow.stage_summary.level2_done, 0);
  const level1Rate = candidateTotal ? Math.min(100, Math.round((level1Total / candidateTotal) * 100)) : 0;

  return (
    <div className="flex flex-col gap-8">
      <section aria-label="Hiring overview" className="rounded-xl border border-[#E0E4D8] bg-[#EFF3E7] p-5 sm:p-7 lg:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white/90 px-3 py-1.5 font-mono text-[11px] tracking-wide text-foreground">
            <span className="h-2 w-2 rounded-full bg-success" /> HR AUTOMATION CONSOLE · LIVE
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">{openRoles} active {openRoles === 1 ? "role" : "roles"}</span>
        </div>

        <div className="grid items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <h1 className="max-w-lg font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-[38px]">
                Talent pipeline, <em className="font-light text-brand-blue">in motion.</em>
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                Sourcing and assessment progress across every open role, in one clear view.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-white/90 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Pipeline stage distribution</span>
                <span className="font-mono text-xs tabular-nums text-foreground">{openRoles} active roles</span>
              </div>
              <div className="flex h-2.5 gap-1 overflow-hidden rounded-full bg-[#EEF1F6]" aria-label="Role distribution by stage">
                {PIPELINE_STAGES.filter((stage) => stage.key !== "done").map((stage) => {
                  const count = stageCounts[stage.key] || 0;
                  return count > 0 ? <span key={stage.key} title={`${stage.label}: ${count}`} className={`${stage.color} h-full min-w-0`} style={{ flexGrow: count, flexBasis: 0 }} /> : null;
                })}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {PIPELINE_STAGES.filter((stage) => stage.key !== "done" && stageCounts[stage.key] > 0).map((stage) => (
                  <span key={stage.key} className="inline-flex items-center gap-1.5 text-xs text-foreground">
                    <span className={`h-2 w-2 rounded-full ${stage.color}`} />
                    {stageCounts[stage.key]} {stage.label}
                  </span>
                ))}
                {openRoles === 0 && <span className="text-xs text-muted-foreground">{total ? "All requisitions are complete." : "No roles in the pipeline yet."}</span>}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <article className="flex min-h-[170px] flex-col justify-between gap-4 rounded-lg bg-primary p-5 text-primary-foreground">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-white/70">Level 1 completed</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"><CheckCircle2 className="h-[18px] w-[18px]" /></span>
              </div>
              <div>
                <div className="flex items-baseline gap-2"><span className="font-display text-4xl font-bold tabular-nums">{String(level1Total).padStart(2, "0")}</span><span className="font-mono text-xs text-white/65">/ {String(candidateTotal).padStart(2, "0")} candidates</span></div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-success" style={{ width: `${level1Rate}%` }} /></div>
                <p className="mt-2 font-mono text-[11px] text-white/65">{level1Rate}% completed</p>
              </div>
            </article>

            <article className="flex min-h-[170px] flex-col justify-between gap-4 rounded-lg border border-border bg-white p-5">
              <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Open roles</span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DDE1FF] text-[#001356]"><BriefcaseBusiness className="h-[18px] w-[18px]" /></span></div>
              <div><div className="flex items-baseline gap-2"><span className="font-display text-4xl font-bold tabular-nums">{String(openRoles).padStart(2, "0")}</span><span className="rounded-full bg-[#DDE1FF] px-2 py-1 text-[11px] font-semibold text-[#001356]">Active</span></div><p className="mt-3 text-sm text-muted-foreground">{complete} completed {complete === 1 ? "requisition" : "requisitions"}</p></div>
            </article>

            <article className="flex min-h-[170px] flex-col justify-between gap-4 rounded-lg border border-border bg-white p-5">
              <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Candidate pool</span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DDE1FF] text-[#001356]"><Users className="h-[18px] w-[18px]" /></span></div>
              <div><div className="flex items-baseline gap-2"><span className="font-display text-4xl font-bold tabular-nums">{String(candidateTotal).padStart(2, "0")}</span><span className="font-mono text-xs text-muted-foreground">across all roles</span></div><p className="mt-3 text-sm text-muted-foreground">Candidates in sourcing and screening</p></div>
            </article>

            <article className="flex min-h-[170px] flex-col justify-between gap-4 rounded-lg border border-border bg-white p-5">
              <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Level 2 interviews</span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-warning-container text-on-warning-container"><Mic className="h-[18px] w-[18px]" /></span></div>
              <div><div className="flex items-baseline gap-2"><span className="font-display text-4xl font-bold tabular-nums">{String(level2Total).padStart(2, "0")}</span><span className="rounded-full bg-warning-container px-2 py-1 text-[11px] font-semibold text-on-warning-container">Completed</span></div><p className="mt-3 text-sm text-muted-foreground">Interview outcomes recorded</p></div>
            </article>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-headline text-2xl font-bold leading-tight">Active <em className="font-light text-brand-blue">requisitions</em></h2>
            <p className="mt-1.5 text-sm text-muted-foreground">Open a role to review its pipeline and candidate progress.</p>
          </div>
          <Link href="/hiring" className="text-sm font-semibold text-brand-blue hover:underline">View all roles <span aria-hidden="true">→</span></Link>
        </div>
        <RequisitionGrid flows={flows.filter((flow) => flow.current_stage !== "done")} emptyMessage={total ? "All current requisitions are complete." : undefined} />
      </section>
    </div>
  );
}
