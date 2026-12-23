"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { NewJdDialog } from "@/components/hiring/new-jd-dialog";
import { listHiringFlows } from "@/lib/api/hiring";
import { cn } from "@/lib/utils";
import { BarChart3, BriefcaseBusiness, LayoutDashboard, LogOut, Plus, Zap } from "lucide-react";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/hiring", label: "Hiring", icon: BriefcaseBusiness },
  { href: "/evaluations", label: "Evaluations", icon: BarChart3 },
];

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { email, role, fullName, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [roleCount, setRoleCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    listHiringFlows().then((rows) => { if (!cancelled) setRoleCount(rows.length); }).catch(() => {});
    return () => { cancelled = true; };
  }, [pathname]);

  const displayName = fullName || email || "User";
  const roleLabel = role?.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Administrator";

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-6 pb-3 pt-5">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5" aria-label="SkillMate Talent OS home">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Zap className="h-[18px] w-[18px] fill-current" />
            </span>
            <span className="flex flex-col">
              <span className="font-headline text-lg font-bold leading-none">SkillMate</span>
              <span className="mt-1 font-mono text-[10px] leading-none text-muted-foreground">TALENT OS</span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="order-3 flex w-full items-center justify-center gap-1 overflow-x-auto rounded-full border border-border bg-muted/80 p-1 sm:order-none sm:w-auto">
            {navigation.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-white hover:text-foreground"
                )}>
                  <Icon className="h-4 w-4 sm:hidden" />
                  {item.label}
                  {item.href === "/hiring" && roleCount !== null && (
                    <span className={cn("rounded-full border px-1.5 py-0.5 font-mono text-[10px] tabular-nums", active ? "border-white/15 bg-white/10 text-white" : "border-border bg-white text-foreground")}>{String(roleCount).padStart(2, "0")}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-9 rounded-full border-border bg-muted px-3 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  <span className="hidden sm:inline">{roleLabel}</span>
                  <span className="sm:hidden">{displayName.split(" ")[0]}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-lg p-1.5">
                <DropdownMenuItem disabled className="text-xs capitalize text-muted-foreground">{displayName} · {roleLabel}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { logout(); router.push("/login"); }} className="rounded-md">
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button onClick={() => setOpen(true)} className="h-10 rounded-full bg-brand-blue px-4 text-white hover:bg-brand-blue/95">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New requisition</span>
              <span className="sm:hidden">New</span>
            </Button>
          </div>
        </div>
      </header>
      <NewJdDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
