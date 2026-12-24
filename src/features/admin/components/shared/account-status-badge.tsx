import { Ban, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AccountStatus } from "@/types";

export interface AccountStatusBadgeProps {
  status: AccountStatus;
  className?: string;
}

export function AccountStatusBadge({
  status,
  className,
}: AccountStatusBadgeProps) {
  const isSuspended = status === "suspended";

  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        isSuspended
          ? "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
          : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200",
        className
      )}
    >
      {isSuspended ? (
        <Ban className="size-3 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
      )}
      <span>{isSuspended ? "Suspended" : "Active"}</span>
    </Badge>
  );
}
