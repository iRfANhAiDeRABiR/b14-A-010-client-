import { Ban, CalendarCheck2, CheckCircle2, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SLOT_STATUS_LABELS } from "@/constants/schedule";
import type { SlotStatus } from "@/features/schedule/types/slot.types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<
  SlotStatus,
  { icon: typeof CheckCircle2; className: string }
> = {
  available: {
    icon: CheckCircle2,
    className: "border-success-border bg-success-subtle text-success",
  },
  held: {
    icon: Clock,
    className: "border-warning-border bg-warning-subtle text-warning",
  },
  booked: {
    icon: CalendarCheck2,
    className: "border-info-border bg-info-subtle text-info",
  },
  cancelled: {
    icon: Ban,
    className: "border-border bg-muted text-muted-foreground",
  },
};

export interface SlotStatusBadgeProps {
  status: SlotStatus;
  isPast?: boolean;
  showIcon?: boolean;
  className?: string;
}

export function SlotStatusBadge({
  status,
  isPast = false,
  showIcon = true,
  className,
}: SlotStatusBadgeProps) {
  const config = STATUS_STYLES[status];
  const Icon = config.icon;
  const label = SLOT_STATUS_LABELS[status];

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <Badge
        variant="outline"
        className={cn(
          "gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
          config.className,
          className
        )}
      >
        {showIcon ? <Icon className="size-3.5 shrink-0" aria-hidden="true" /> : null}
        <span>{label}</span>
      </Badge>

      {isPast ? (
        <Badge
          variant="outline"
          className="rounded-full border-border bg-muted/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
        >
          Past
        </Badge>
      ) : null}
    </div>
  );
}
