"use client";

import { Badge } from "@/components/ui/badge";
import { STATUS_COLORS } from "@/lib/constants";

interface StatusDotProps {
  status: string;
  label?: string;
}

export function StatusBadge({ status, label }: StatusDotProps) {
  const colors = STATUS_COLORS[status] || "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20";
  return (
    <Badge variant="secondary" className={colors}>
      {label || status.replace(/_/g, " ")}
    </Badge>
  );
}
