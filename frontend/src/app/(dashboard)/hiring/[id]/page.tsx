"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { PageSkeleton } from "@/components/shared/loading-skeleton";
import { StatusBadge } from "@/components/shared/status-dot";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RequirementsCard } from "@/components/sourcing/requirements-card";
import { SearchPlanCard } from "@/components/sourcing/search-plan-card";
import { SourceButton } from "@/components/sourcing/source-button";
import { ProfilesTable } from "@/components/sourcing/profiles-table";
import { StageStepper } from "@/components/hiring/stage-stepper";
import { ActivityFeed, Level1RunPanel } from "@/components/hiring/level1-run-panel";
import { CandidatesTable } from "@/components/hiring/candidates-table";
import { Level1DetailSheet } from "@/components/hiring/level1-detail-sheet";
import { useSkillmateExtension } from "@/hooks/use-skillmate-extension";
import {
  deleteSourcingJd, getSourcingJd, listProfiles, reanalyzeSourcingJd, updateRequirements, updateSearchPlan,
} from "@/lib/api/sourcing";
import { getHiringFlow, startLevel1 } from "@/lib/api/hiring";
import { ArrowLeft, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { SourcedProfile, SourcingJdDetail } from "@/types/sourcing";
import type { FlowCandidate, HiringFlow } from "@/types/hiring";

const FAST_MS = 2000;
const SLOW_MS = 8000;

function isActive(f: HiringFlow) {
  return (
    f.jd.analysis_status === "generating" ||
    f.stages.some((s) => s.status === "running") ||
    f.level1_run?.status === "running" ||
    f.candidates.some((c) => ["in_progress", "evaluating"].includes(c.level1.status) || c.level2.status === "in_progress")
  );
}

export default function HiringFlowPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const ext = useSkillmateExtension();

  const [jd, setJd] = useState<SourcingJdDetail | null>(null);
  const [profiles, setProfiles] = useState<SourcedProfile[]>([]);
  const [flow, setFlow] = useState<HiringFlow | null>(null);
  const [flowError, setFlowError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [viewL1, setViewL1] = useState<FlowCandidate | null>(null);

  const [tick, setTick] = useState(0);
  const load = useCallback(() => setTick((n) => n + 1), []);
  const [flowTick, setFlowTick] = useState(0);
  const reloadFlow = useCallback(() => setFlowTick((n) => n + 1), []);

  // Sourcing JD + profiles
  useEffect(() => {
    let cancelled = false;
    Promise.all([getSourcingJd(id), listProfiles(id)])
      .then(([detail, rows]) => {
        if (cancelled) return;
        setJd(detail);
        setProfiles(rows);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        toast.error((err as { message?: string })?.message || "Failed to load");
        router.replace("/hiring");
      });
    return () => { cancelled = true; };
  }, [id, router, tick]);

  const working = jd?.analysis_status === "generating" || !!jd?.active_run;
  useEffect(() => {
    if (!working) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [working, load]);

  // Flow: every 2s while anything is active, otherwise every 8s
  const activeRef = useRef(true);
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = async () => {
      try {
        const f = await getHiringFlow(id);
        if (cancelled) return;
        setFlow(f);
        setFlowError(null);
        activeRef.current = isActive(f);
      } catch (err: unknown) {
        if (cancelled) return;
        setFlowError((err as { message?: string })?.message || "Could not load the hiring flow");
      }
      if (!cancelled) timer = setTimeout(run, activeRef.current ? FAST_MS : SLOW_MS);
    };
    run();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [id, flowTick]);

  // Keep sourcing data fresh while the flow is sourcing
  const sourcingRunning = flow?.stages.some((s) => s.key === "sourcing" && s.status === "running");
  useEffect(() => {
    if (!sourcingRunning || working) return;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [sourcingRunning, working, load]);

  if (!jd) return <PageSkeleton />;

  const onDelete = async () => {
    if (!window.confirm("Delete this JD and all its sourced profiles?")) return;
    try {
      await deleteSourcingJd(jd.id);
      router.replace("/hiring");
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Delete failed");
    }
  };

  const onStartLevel1 = async () => {
    setStarting(true);
    try {
      await startLevel1(jd.id);
      toast.success("Level 1 started");
      reloadFlow();
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || "Could not start Level 1");
    } finally {
      setStarting(false);
    }
  };

  const activeStage = flow?.stages.find((stage) => ["running", "waiting", "failed"].includes(stage.status))
    ?? [...(flow?.stages ?? [])].reverse().find((stage) => stage.status === "done")
    ?? flow?.stages[0];
  const activeStageIndex = activeStage && flow ? flow.stages.findIndex((stage) => stage.key === activeStage.key) : 0;
  const stageProgress = flow?.stages.length ? Math.round(((activeStageIndex + 1) / flow.stages.length) * 100) : 0;
  const experienceSummary = jd.requirements.experience_min_years != null && jd.requirements.experience_max_years != null
    ? `${jd.requirements.experience_min_years}–${jd.requirements.experience_max_years} yrs experience`
    : jd.requirements.experience_min_years != null
      ? `${jd.requirements.experience_min_years}+ yrs experience`
      : jd.requirements.experience_max_years != null ? `Up to ${jd.requirements.experience_max_years} yrs experience` : null;
  const requirementsSummary = [
    jd.requirements.mandatory_skills.slice(0, 3).map((skill) => skill.name).join(" + "),
    experienceSummary,
    jd.requirements.locations.slice(0, 2).join(", "),
    jd.requirements.ctc_max_lacs ? `Max CTC ${jd.requirements.ctc_max_lacs}L` : null,
  ].filter(Boolean).join(" · ");
  const requisitionNumber = jd.id.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase();

  return (
    <div className="flex flex-1 flex-col gap-7">
      <section aria-label="Requisition header and stages" className="flex flex-col gap-6 rounded-xl border border-[#E0E4D8] bg-[#EFF3E7] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/hiring" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-blue">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Hiring
            </Link>
            <span className="rounded-full border border-border bg-white/80 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">REQ-{requisitionNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            {jd.analysis_status === "done" && <SourceButton jd={jd} ext={ext} onChanged={() => { load(); reloadFlow(); }} />}
            <Button variant="outline" size="icon" title="Delete requisition" aria-label="Delete requisition" className="h-9 w-9 rounded-full bg-white" onClick={onDelete}><Trash2 className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="grid items-center gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-2 lg:col-span-8">
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-[38px]">{jd.requirements.role_title || jd.title}</h1>
            <p className="text-sm leading-6 text-muted-foreground">{requirementsSummary || jd.title}</p>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-lg bg-primary p-4 text-primary-foreground lg:col-span-4">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/65">Current stage</span>
              <span className="font-headline text-base font-bold">{flow?.stages.length && flow.stages.every((stage) => stage.status === "done") ? "Completed" : activeStage?.label || "JD analysis"}</span>
              <span className="font-mono text-[11px] text-white/65">Pass mark &gt; {flow?.settings.pass_percent ?? "—"}%</span>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 font-mono text-sm tabular-nums">{stageProgress}%</span>
          </div>
        </div>

        {flow && <StageStepper stages={flow.stages} />}
      </section>

      {!flow && flowError ? (
        <p className="whitespace-pre-wrap rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{flowError}</p>
      ) : null}

      {jd.analysis_status !== "done" ? (
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-5">
            {jd.analysis_status === "generating" ? (
              <p className="inline-flex items-center gap-2 text-sm"><Loader2 className="h-4 w-4 animate-spin" /> Analyzing the JD and building the ResDex search…</p>
            ) : (
              <>
                <div className="space-y-1">
                  <StatusBadge status="failed" label="analysis failed" />
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">{jd.analysis_error}</p>
                </div>
                <Button variant="outline" onClick={async () => { await reanalyzeSourcingJd(jd.id); load(); reloadFlow(); }}>
                  <RefreshCw className="mr-2 h-4 w-4" /> Re-analyze
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="pipeline">
          <TabsList variant="line" className="h-11 gap-5 border-b border-border px-1">
            <TabsTrigger value="pipeline" className="rounded-none px-1 after:bg-brand-blue data-[state=active]:text-brand-blue">Pipeline &amp; telemetry</TabsTrigger>
            <TabsTrigger value="sourcing" className="rounded-none px-1 after:bg-brand-blue data-[state=active]:text-brand-blue">JD &amp; Sourcing</TabsTrigger>
          </TabsList>

          <TabsContent value="pipeline" className="mt-4 space-y-4">
            {flow ? (
              <>
                <div className="grid items-stretch gap-5 lg:grid-cols-12">
                  <div className="lg:col-span-7"><Level1RunPanel flow={flow} starting={starting} onStart={onStartLevel1} /></div>
                  <div className="lg:col-span-5"><ActivityFeed flow={flow} /></div>
                </div>
                <CandidatesTable
                  candidates={flow.candidates}
                  passPercent={flow.settings.pass_percent}
                  onViewLevel1={setViewL1}
                  onChanged={reloadFlow}
                />
              </>
            ) : !flowError ? (
              <PageSkeleton />
            ) : null}
          </TabsContent>

          <TabsContent value="sourcing" className="mt-4 space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <RequirementsCard
                requirements={jd.requirements}
                onSave={async (req) => { setJd(await updateRequirements(jd.id, req)); toast.success("Requirements saved"); load(); }}
              />
              <SearchPlanCard
                plan={jd.search_plan}
                onSave={async (plan) => { setJd(await updateSearchPlan(jd.id, plan)); toast.success("Search updated"); }}
              />
            </div>
            {jd.pool_exhausted && jd.pool_count === 0 && (
              <p className="text-sm text-amber-600">No more matches for this search. Edit the keywords or switch between primary and narrowed.</p>
            )}
            <Card>
              <CardContent className="p-4">
                <ProfilesTable profiles={profiles} counts={jd.counts} runs={jd.runs} ext={ext} onChanged={() => { load(); reloadFlow(); }} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <Level1DetailSheet
        candidate={viewL1}
        fallbackAssessmentId={flow?.level1_run?.assessment_id}
        onClose={() => setViewL1(null)}
      />
    </div>
  );
}
