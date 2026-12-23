"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { LayoutDashboard, Briefcase, BarChart3, PanelLeftClose, PanelLeftOpen } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", hint: "Overview & stats", icon: LayoutDashboard },
  { href: "/hiring", label: "Hiring", hint: "JDs, sourcing & screening", icon: Briefcase },
  { href: "/evaluations", label: "Evaluations", hint: "Interview results", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useUiStore();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200",
        sidebarOpen ? "w-64" : "w-[72px]"
      )}
    >
      <div className={cn("relative flex h-16 items-center border-b border-sidebar-border px-4", sidebarOpen ? "justify-between" : "justify-center")}>
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Briefcase className="h-4.5 w-4.5" />
          </span>
          {sidebarOpen && (
            <span className="text-lg font-semibold tracking-tight text-white">
              Skill<span className="text-sidebar-foreground">Mate</span>
            </span>
          )}
        </Link>
        {sidebarOpen && (
          <button
            onClick={toggleSidebar}
            aria-label="Collapse sidebar"
            className="rounded-lg p-1.5 text-sidebar-foreground/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {!sidebarOpen && (
        <button
          onClick={toggleSidebar}
          aria-label="Expand sidebar"
          className="relative mx-auto mt-3 rounded-lg p-2 text-sidebar-foreground/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          <PanelLeftOpen className="h-4 w-4" />
        </button>
      )}

      <nav className="relative mt-4 flex-1 space-y-1 px-3">
        {sidebarOpen && (
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/40">
            Workspace
          </p>
        )}
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              title={!sidebarOpen ? link.label : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                !sidebarOpen && "justify-center px-0",
                active
                  ? "bg-sidebar-accent text-white"
                  : "text-sidebar-foreground/70 hover:bg-white/[0.07] hover:text-white"
              )}
            >
              <Icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-white" : "text-sidebar-foreground/60 group-hover:text-white")} />
              {sidebarOpen && (
                <span className="flex flex-col leading-tight">
                  <span>{link.label}</span>
                  <span className={cn("text-[10.5px] font-normal", active ? "text-white/70" : "text-sidebar-foreground/40")}>{link.hint}</span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {sidebarOpen && (
        <div className="relative m-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <p className="text-xs font-semibold text-white">Hiring workflow</p>
          <p className="mt-0.5 text-[11px] leading-snug text-sidebar-foreground/50">
            Roles, sourcing and interviews
          </p>
        </div>
      )}
    </aside>
  );
}
