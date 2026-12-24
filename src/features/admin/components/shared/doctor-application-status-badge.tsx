import { CheckCircle2, Clock3, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { DoctorApplicationStatus } from "@/features/admin/types/admin.types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<
  DoctorApplicationStatus,
  { label: string; badgeClass: string; Icon: typeof Clock3 }
> = {
  pending: {
    label: "Pending Review",
    badgeClass:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200",
    Icon: Clock3,
  },
  approved: {
    label: "Approved",
    badgeClass:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200",
    Icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    badgeClass:
      "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200",
    Icon: XCircle,
  },
};

export interface DoctorApplicationStatusBadgeProps {
  status: DoctorApplicationStatus;
  className?: string;
}

export function DoctorApplicationStatusBadge({
  status,
  className,
}: DoctorApplicationStatusBadgeProps) {
  const cfg = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
  const Icon = cfg.Icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        cfg.badgeClass,
        className
      )}
    >
      <Icon className="size-3 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </Badge>
  );
}
