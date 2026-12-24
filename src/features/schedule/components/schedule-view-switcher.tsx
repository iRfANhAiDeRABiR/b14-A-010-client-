"use client";

import { SCHEDULE_VIEW_OPTIONS } from "@/constants/schedule";
import type { ScheduleViewMode } from "@/features/schedule/types/slot.types";
import { cn } from "@/lib/utils";

export interface ScheduleViewSwitcherProps {
  value: ScheduleViewMode;
  onChange: (view: ScheduleViewMode) => void;
}

export function ScheduleViewSwitcher({
  value,
  onChange,
}: ScheduleViewSwitcherProps) {
  return (
    <div
      role="tablist"
      aria-label="Calendar view mode"
      className="inline-grid grid-cols-4 rounded-xl border border-border bg-muted/60 p-1"
    >
      {SCHEDULE_VIEW_OPTIONS.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
              isActive
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
