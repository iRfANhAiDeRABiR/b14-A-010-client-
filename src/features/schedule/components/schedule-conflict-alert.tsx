import { AlertTriangle, Info } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ScheduleConflictAlertProps {
  message: string;
  tone?: "conflict" | "info";
  className?: string;
}

export function ScheduleConflictAlert({
  message,
  tone = "conflict",
  className,
}: ScheduleConflictAlertProps) {
  const isConflict = tone === "conflict";

  return (
    <div
      role={isConflict ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed",
        isConflict
          ? "border-destructive-border bg-destructive-subtle/50 text-destructive"
          : "border-info-border bg-info-subtle/50 text-info",
        className
      )}
    >
      {isConflict ? (
        <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : (
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      )}
      <span className="font-medium text-foreground">{message}</span>
    </div>
  );
}
