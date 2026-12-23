"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { promoteCandidate, resendLevel1, resendLevel2Key } from "@/lib/api/hiring";
import { cn, formatDate } from "@/lib/utils";
import { CheckCircle2, Loader2, MoreHorizontal, Users } from "lucide-react";
import { toast } from "sonner";
import type { FlowCandidate, Level1Status, Level2Status } from "@/types/hiring";

const L1_BADGE: Record<Level1Status, string> = {
  not_started: "bg-slate-100 text-slate-700",
  invited: "bg-warning-container text-on-warning-container",
  in_progress: "bg-[#DDE1FF] text-[#001356]",
  evaluating: "bg-[#DDE1FF] text-[#001356]",
  passed: "bg-success-container text-on-success-container",
  failed: "bg-[#FFDAD6] text-[#93000A]",
  terminated: "bg-[#FFDAD6] text-[#93000A]",
};

const L2_BADGE: Record<Level2Status, string> = {
  not_started: "bg-slate-100 text-slate-700",
  scheduled: "bg-warning-container text-on-warning-container",
  in_progress: "bg-[#DDE1FF] text-[#001356]",
  completed: "bg-[#DDE1FF] text-[#001356]",
  report_ready: "bg-success-container text-on-success-container",
};

const label = (status: string) => status.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function CandidatesTable({ candidates, passPercent, onViewLevel1, onChanged }: {
  candidates: FlowCandidate[];
  passPercent: number;
  onViewLevel1: (candidate: FlowCandidate) => void;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (key: string, fn: () => Promise<{ sent?: boolean; interview_id?: string }>, ok: string) => {
    setBusy(key);
    try {
      const result = await fn();
      if (result.sent === false) toast.error("The email could not be sent. Check the activity log.");
      else toast.success(ok);
      onChanged();
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Action failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-headline text-2xl font-bold">Shortlisted <em className="font-light text-brand-blue">candidates</em></h2>
          <span className="rounded-full border border-border bg-muted px-2.5 py-1 font-mono text-xs tabular-nums">{String(candidates.length).padStart(2, "0")}</span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">Pass mark &gt; {passPercent}%</span>
      </div>

      {candidates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white px-6 py-12 text-center">
          <Users className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-semibold">No candidates in this requisition yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Sourced profiles will appear here as they are shortlisted.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
          {candidates.map((candidate, index) => {
            const l1 = candidate.level1;
            const l2 = candidate.level2;
            const pct = l1.percentage;
            const canViewL1 = !!l1.submission_id;
            const hasEval = !!l2.interview_id && (l2.status === "completed" || l2.status === "report_ready");
            const live = !!l2.interview_id && l2.status === "in_progress";
            const rowBusy = busy?.startsWith(candidate.id) ?? false;
            const initials = candidate.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
            const avatarTone = ["bg-primary text-primary-foreground", "bg-brand-blue text-white", "bg-[#DDE1FF] text-[#001356]"][index % 3];
            const score = candidate.score == null ? null : Math.max(0, Math.min(100, candidate.score));

            return (
              <article key={candidate.id} className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-white p-5 transition-colors hover:border-brand-blue/50 sm:p-6">
                <div className="flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold", avatarTone)}>{initials}</span>
                      <div className="min-w-0">
                        <h3 className="truncate font-title text-[15px] font-semibold">{candidate.name}</h3>
                        <p className="truncate font-mono text-xs text-muted-foreground">{candidate.email || "No email address"}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Actions for ${candidate.name}`} className="h-8 w-8 shrink-0 rounded-full text-muted-foreground" disabled={rowBusy}>
                          {rowBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem disabled={!canViewL1} onClick={() => onViewLevel1(candidate)}>View Level 1 detail</DropdownMenuItem>
                        {hasEval && <DropdownMenuItem asChild><Link href={`/evaluations/${l2.interview_id}`}>View Level 2 evaluation</Link></DropdownMenuItem>}
                        {live && <DropdownMenuItem asChild><Link href={`/interviews/${l2.interview_id}/live`}>Watch Level 2 live</Link></DropdownMenuItem>}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem disabled={!candidate.email || !["not_started", "invited"].includes(l1.status)} onClick={() => run(`${candidate.id}:l1`, () => resendLevel1(candidate.id), "Level 1 invite re-sent")}>Resend Level 1 key</DropdownMenuItem>
                        <DropdownMenuItem disabled={l2.status !== "scheduled"} onClick={() => run(`${candidate.id}:l2`, () => resendLevel2Key(candidate.id), "Level 2 key re-sent")}>Resend Level 2 key</DropdownMenuItem>
                        <DropdownMenuItem disabled={l2.status !== "not_started"} onClick={() => {
                          if (!window.confirm(`Promote ${candidate.name} to Level 2 regardless of the Level 1 result?`)) return;
                          run(`${candidate.id}:promote`, () => promoteCandidate(candidate.id), "Scheduled for Level 2");
                        }}>Promote to Level 2</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-muted-foreground">Sourcing match score</span>
                      <span className="font-mono text-sm tabular-nums">{score == null ? "—" : `${Math.round(score)} / 100`}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#EEF1F6]" role="progressbar" aria-label="Sourcing match score" aria-valuenow={score ?? 0} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-brand-blue" style={{ width: `${score ?? 0}%` }} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 border-t border-border pt-4">
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <span className="text-[11px] font-semibold text-muted-foreground">Level 1</span>
                    <Badge variant="secondary" className={cn("w-fit rounded-full px-2 py-1 text-[10px]", L1_BADGE[l1.status])}>{label(l1.status)}</Badge>
                    {pct != null && <span className={cn("font-mono text-xs tabular-nums", l1.status === "passed" ? "text-success" : l1.status === "failed" || l1.status === "terminated" ? "text-destructive" : "text-foreground")}>{Math.round(pct * 10) / 10}%</span>}
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <span className="text-[11px] font-semibold text-muted-foreground">Level 2</span>
                    <Badge variant="secondary" className={cn("w-fit rounded-full px-2 py-1 text-[10px]", L2_BADGE[l2.status])}>{label(l2.status)}</Badge>
                    {l2.due_date && l2.status === "scheduled" && <span className="truncate text-[10px] text-muted-foreground">Due {formatDate(l2.due_date)}</span>}
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <span className="text-[11px] font-semibold text-muted-foreground">Final report</span>
                    {candidate.final_report_sent
                      ? <span className="inline-flex items-center gap-1 text-xs font-medium text-success"><CheckCircle2 className="h-3.5 w-3.5" /> Sent</span>
                      : <span className="text-xs text-muted-foreground">Pending</span>}
                    {l1.status === "invited" && l1.key_expires_at && <span className="truncate text-[10px] text-muted-foreground">Key expires {formatDate(l1.key_expires_at)}</span>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
