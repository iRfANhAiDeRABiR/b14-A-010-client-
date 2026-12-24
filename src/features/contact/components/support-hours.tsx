"use client";

import * as React from "react";
import { Clock } from "lucide-react";

import {
  CONTACT_CONFIG,
  evaluateSupportHoursStatus,
  type SupportHoursEvaluation,
} from "@/constants/contact";
import type { SupportSchedule } from "@/features/contact/types/contact.types";
import { cn } from "@/lib/utils";

export interface SupportHoursProps {
  schedule?: SupportSchedule;
  hoursLabel?: string;
  timezone?: string;
  referenceDate?: Date;
}

const EMPTY_SUBSCRIBE = () => () => {};

/**
 * Displays configured support operating schedule and live Asia/Dhaka availability
 * without server/client hydration mismatch. Shows an honest fallback when no
 * verified operating schedule is configured.
 */
export function SupportHours({
  schedule = CONTACT_CONFIG.supportSchedule,
  hoursLabel = CONTACT_CONFIG.supportHours,
  timezone = CONTACT_CONFIG.supportTimezone,
  referenceDate,
}: SupportHoursProps) {
  // Use useSyncExternalStore to avoid SSR/client timestamp mismatch when computing live status
  const isClient = React.useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

  const liveEvaluation: SupportHoursEvaluation | null = React.useMemo(() => {
    if (!schedule) {
      return null;
    }
    if (!referenceDate && !isClient) {
      return null;
    }
    return evaluateSupportHoursStatus(schedule, referenceDate ?? new Date());
  }, [isClient, referenceDate, schedule]);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Clock className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <h3>Support Hours</h3>
      </div>

      {schedule ? (
        <div className="space-y-2.5 pl-6 text-xs text-muted-foreground">
          {liveEvaluation ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                liveEvaluation.status === "open"
                  ? "border-success-border bg-success-subtle text-success"
                  : "border-border bg-muted text-muted-foreground"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  liveEvaluation.status === "open"
                    ? "bg-success"
                    : "bg-muted-foreground"
                )}
              />
              <span>{liveEvaluation.label}</span>
            </span>
          ) : null}

          <dl className="space-y-1">
            {schedule.days.map((item) => (
              <div
                key={item.day}
                className="flex items-center justify-between gap-3"
              >
                <dt className="font-medium text-foreground/85">{item.label}</dt>
                <dd>{item.closed ? "Closed" : `${item.open} – ${item.close}`}</dd>
              </div>
            ))}
          </dl>

          <p className="text-[11px] text-muted-foreground/85">
            Timezone: {schedule.timezone || timezone}
          </p>
        </div>
      ) : hoursLabel ? (
        <div className="space-y-1 pl-6 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{hoursLabel}</p>
          <p className="text-xs">Timezone: {timezone}</p>
        </div>
      ) : (
        <p className="pl-6 text-xs leading-relaxed text-muted-foreground">
          Submit a support ticket and keep your reference for follow-up. All
          ticket timestamps are displayed in {timezone}.
        </p>
      )}
    </div>
  );
}
