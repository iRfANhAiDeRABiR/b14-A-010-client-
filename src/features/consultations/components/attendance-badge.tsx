import { CheckCircle2, MinusCircle, UserX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/types";

const ATTENDANCE_CONFIG: Record<
  AttendanceStatus,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  Present: {
    label: "Present",
    icon: CheckCircle2,
    className: "border-success-border bg-success-subtle text-success",
  },
  Absent: {
    label: "Absent",
    icon: UserX,
    className:
      "border-destructive-border bg-destructive-subtle text-destructive",
  },
  "Not Marked": {
    label: "Not Marked",
    icon: MinusCircle,
    className: "border-border bg-muted text-muted-foreground",
  },
};

export interface AttendanceBadgeProps {
  attendance: AttendanceStatus;
  showIcon?: boolean;
  className?: string;
}

export function AttendanceBadge({
  attendance,
  showIcon = true,
  className,
}: AttendanceBadgeProps) {
  const config = ATTENDANCE_CONFIG[attendance] ?? ATTENDANCE_CONFIG["Not Marked"];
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
