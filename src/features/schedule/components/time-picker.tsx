"use client";

import * as React from "react";
import { Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SCHEDULE_DURATION_PRESETS } from "@/constants/schedule";
import {
  addMinutesToHHmm,
  calculateDurationMinutesFromHHmm,
  formatDurationLabel,
  formatHHmmTo12h,
  isValidHHmm,
} from "@/features/schedule/utils/schedule-date.utils";
import { cn } from "@/lib/utils";

export interface ScheduleTimePickerProps {
  startTime: string;
  endTime: string;
  startError?: string;
  endError?: string;
  hasConflict?: boolean;
  disabled?: boolean;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
}

export function ScheduleTimePicker({
  startTime,
  endTime,
  startError,
  endError,
  hasConflict = false,
  disabled = false,
  onStartTimeChange,
  onEndTimeChange,
}: ScheduleTimePickerProps) {
  const startId = React.useId();
  const endId = React.useId();

  const durationMinutes = calculateDurationMinutesFromHHmm(startTime, endTime);

  const handleApplyPreset = (minutes: number) => {
    const computedEnd = addMinutesToHHmm(startTime, minutes);
    if (computedEnd) {
      onEndTimeChange(computedEnd);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={startId} className="text-sm font-medium">
              Start Time <span className="text-destructive">*</span>
            </Label>
            {isValidHHmm(startTime) ? (
              <span className="text-xs font-medium text-muted-foreground">
                {formatHHmmTo12h(startTime)}
              </span>
            ) : null}
          </div>

          <Input
            id={startId}
            type="time"
            step={60}
            disabled={disabled}
            value={startTime}
            aria-invalid={Boolean(startError) || hasConflict}
            onChange={(event) => onStartTimeChange(event.target.value)}
            className={cn(
              hasConflict && "border-destructive ring-2 ring-destructive/20"
            )}
          />

          {startError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {startError}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={endId} className="text-sm font-medium">
              End Time <span className="text-destructive">*</span>
            </Label>
            {isValidHHmm(endTime) ? (
              <span className="text-xs font-medium text-muted-foreground">
                {formatHHmmTo12h(endTime)}
              </span>
            ) : null}
          </div>

          <Input
            id={endId}
            type="time"
            step={60}
            disabled={disabled}
            value={endTime}
            aria-invalid={Boolean(endError) || hasConflict}
            onChange={(event) => onEndTimeChange(event.target.value)}
            className={cn(
              hasConflict && "border-destructive ring-2 ring-destructive/20"
            )}
          />

          {endError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {endError}
            </p>
          ) : null}
        </div>
      </div>

      {/* Duration Calculation & Convenient Optional Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <Clock className="size-3.5 text-primary" aria-hidden="true" />
          <span>
            Duration:{" "}
            <strong className="font-semibold text-primary">
              {durationMinutes > 0
                ? formatDurationLabel(durationMinutes)
                : "Select valid times"}
            </strong>
          </span>
        </span>

        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 text-[11px] text-muted-foreground">
            Presets:
          </span>
          {SCHEDULE_DURATION_PRESETS.map((minutes) => {
            const candidate = addMinutesToHHmm(startTime, minutes);
            const active = durationMinutes === minutes;
            return (
              <Button
                key={minutes}
                type="button"
                size="xs"
                variant={active ? "default" : "outline"}
                disabled={disabled || !candidate}
                onClick={() => handleApplyPreset(minutes)}
                className="h-6 px-2 text-[11px]"
              >
                {minutes}m
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
