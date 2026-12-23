export const ROUTES = {
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  HIRING: "/hiring",
  EVALUATIONS: "/evaluations",
  EXAM: "/exam",
  INTERVIEW_LOBBY: "/interview/lobby",
  INTERVIEW_SESSION: "/interview/session",
  INTERVIEW_COMPLETE: "/interview/complete",
} as const;

export const STATUS_COLORS: Record<string, string> = {
  draft: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
  ready: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  used: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20",
  finalized: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20",
  completed: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  partially_completed: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
  active: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  generating: "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20",
  failed: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
  assigned: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20",
  in_progress: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
  report_generating: "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20",
  report_ready: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  report_failed: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20",
};

export const ROLE_HOME: Record<string, string> = {
  super_admin: ROUTES.DASHBOARD,
  candidate: ROUTES.INTERVIEW_LOBBY,
};
