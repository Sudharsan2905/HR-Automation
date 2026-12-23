"use client";

import { Topbar } from "./topbar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white font-body">
      <Topbar />
      <main className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col gap-8 px-6 pb-10 pt-4">{children}</main>
    </div>
  );
}
