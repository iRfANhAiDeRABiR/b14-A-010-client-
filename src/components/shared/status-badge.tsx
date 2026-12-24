import {
  Activity,
  AlertOctagon,
  BadgeCheck,
  Ban,
  CalendarCheck2,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  ShieldCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { CareSyncStatus } from "@/types";

interface StatusConfig {
  label: string;
  icon: LucideIcon;
  className: string;
}

const STATUS_MAP: Record<CareSyncStatus, StatusConfig> = {
  Pending: {
    label: "Pending",
    icon: Clock,
    className: "border-warning-border bg-warning-subtle text-warning",
  },
  Confirmed: {
    label: "Confirmed",
    icon: CalendarCheck2,
    className: "border-info-border bg-info-subtle text-info",
  },
  Completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: "border-success-border bg-success-subtle text-success",
  },
  Cancelled: {
    label: "Cancelled",
    icon: XCircle,
    className: "border-destructive-border bg-destructive-subtle text-destructive",
  },
  Paid: {
    label: "Paid",
    icon: BadgeCheck,
    className: "border-success-border bg-success-subtle text-success",
  },
  Unpaid: {
    label: "Unpaid",
    icon: CircleDollarSign,
    className: "border-warning-border bg-warning-subtle text-warning",
  },
  Approved: {
    label: "Approved",
    icon: CheckCircle2,
    className: "border-success-border bg-success-subtle text-success",
  },
  Rejected: {
    label: "Rejected",
    icon: Ban,
    className: "border-destructive-border bg-destructive-subtle text-destructive",
  },
  Verified: {
    label: "Verified",
    icon: ShieldCheck,
    className: "border-primary/25 bg-accent text-accent-foreground",
  },
  Suspended: {
    label: "Suspended",
    icon: AlertOctagon,
    className: "border-destructive-border bg-destructive-subtle text-destructive",
  },
  "In-Progress": {
    label: "In Progress",
    icon: Activity,
    className: "border-info-border bg-info-subtle text-info",
  },
};

export interface StatusBadgeProps {
  status: CareSyncStatus;
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  showIcon = true,
  className,
}: StatusBadgeProps) {
  const config = STATUS_MAP[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.className,
        className
      )}
    >
      {showIcon ? <Icon className="size-3.5 shrink-0" aria-hidden="true" /> : null}
      <span>{config.label}</span>
    </Badge>
  );
}
