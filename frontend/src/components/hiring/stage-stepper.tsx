"use client";

import { cn } from "@/lib/utils";
import { AlertCircle, Check, Clock, Loader2, PauseCircle } from "lucide-react";
import type { FlowStage, StageStatus } from "@/types/hiring";

const STYLE: Record<StageStatus, { ring: string; text: string }> = {
  pending: { ring: "bg-[#EEF1F6] text-muted-foreground", text: "text-muted-foreground" },
  waiting: { ring: "bg-warning-container text-on-warning-container", text: "text-on-warning-container" },
  running: { ring: "bg-[#DDE1FF] text-[#124AF0]", text: "text-[#124AF0]" },
  done: { ring: "bg-success-container text-on-success-container", text: "text-on-success-container" },
  failed: { ring: "bg-[#FFDAD6] text-[#93000A]", text: "text-[#93000A]" },
};

function StageIcon({ status }: { status: StageStatus }) {
  const cls = "h-4 w-4";
  if (status === "done") return <Check className={cls} />;
  if (status === "running") return <Loader2 className={cn(cls, "animate-spin")} />;
  if (status === "failed") return <AlertCircle className={cls} />;
  if (status === "waiting") return <PauseCircle className={cls} />;
  return <Clock className={cls} />;
}

export function StageStepper({ stages }: { stages: FlowStage[] }) {
  return (
    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {stages.map((s, i) => {
        const st = STYLE[s.status] ?? STYLE.pending;
        return (
          <li key={s.key} className={cn("flex min-h-[102px] flex-col gap-1 rounded-lg border border-border bg-white p-3", s.status === "running" && "border-2 border-brand-blue", s.status === "waiting" && "border-warning/50", s.status === "pending" && "bg-white/70")}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">{String(i + 1).padStart(2, "0")} · {s.key.toUpperCase()}</span>
              <span className={cn("flex h-5 w-5 items-center justify-center rounded-full", st.ring)}><StageIcon status={s.status} /></span>
            </div>
            <p className="mt-1 text-sm font-semibold text-foreground">{s.label}</p>
            <p className={cn("text-xs font-medium capitalize", st.text)}>{s.status.replace(/_/g, " ")}</p>
            {s.detail && <p className="text-[11px] leading-4 text-muted-foreground">{s.detail}</p>}
            {s.error && <p className="text-[11px] leading-4 text-[#93000A]">{s.error}</p>}
          </li>
        );
      })}
    </ol>
  );
}
