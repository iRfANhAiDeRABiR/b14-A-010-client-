import { CheckCircle2, Clock3, CircleDot } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { SupportTicketStatus } from "@/features/contact/types/contact.types";
import { normalizeTicketStatus } from "@/features/admin/utils/admin-operations.utils";
import { cn } from "@/lib/utils";

export interface TicketStatusBadgeProps {
  status: SupportTicketStatus | string;
  className?: string;
}

export function TicketStatusBadge({
  status,
  className,
}: TicketStatusBadgeProps) {
  const normalized = normalizeTicketStatus(status);

  if (normalized === "Resolved") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "inline-flex items-center gap-1 rounded-full border-success-border bg-success-subtle px-2.5 py-0.5 text-[11px] font-semibold text-success",
          className
        )}
      >
        <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
        <span>Resolved</span>
      </Badge>
    );
  }

  if (normalized === "In Progress") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "inline-flex items-center gap-1 rounded-full border-warning-border bg-warning-subtle px-2.5 py-0.5 text-[11px] font-semibold text-warning",
          className
        )}
      >
        <Clock3 className="size-3 shrink-0" aria-hidden="true" />
        <span>In Progress</span>
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border-info-border bg-info-subtle px-2.5 py-0.5 text-[11px] font-semibold text-info",
        className
      )}
    >
      <CircleDot className="size-3 shrink-0" aria-hidden="true" />
      <span>Open</span>
    </Badge>
  );
}
