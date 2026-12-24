"use client";

import * as React from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDhakaDateHeading } from "@/features/schedule/utils/schedule-date.utils";

export interface QueueDateNavigationProps {
  selectedDate: string;
  isToday: boolean;
  onPreviousDay: () => void;
  onNextDay: () => void;
  onToday: () => void;
  onSelectDate: (nextDate: string) => void;
}

export function QueueDateNavigation({
  selectedDate,
  isToday,
  onPreviousDay,
  onNextDay,
  onToday,
  onSelectDate,
}: QueueDateNavigationProps) {
  const datePickerId = React.useId();

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-lg border border-border bg-background p-0.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onPreviousDay}
            aria-label="Previous day"
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Previous Day</span>
          </Button>

          <Button
            type="button"
            variant={isToday ? "secondary" : "ghost"}
            size="sm"
            onClick={onToday}
            disabled={isToday}
            className="h-8 px-3 text-xs font-semibold"
          >
            Today
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onNextDay}
            aria-label="Next day"
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <span className="hidden sm:inline">Next Day</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <p className="inline-flex items-center gap-2 px-1 font-heading text-sm font-semibold text-foreground sm:text-base">
          <CalendarDays className="size-4 text-primary" aria-hidden="true" />
          <span>{formatDhakaDateHeading(selectedDate)}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Label
          htmlFor={datePickerId}
          className="text-xs font-medium whitespace-nowrap text-muted-foreground"
        >
          Jump to Date
        </Label>
        <Input
          id={datePickerId}
          type="date"
          value={selectedDate}
          onChange={(event) => {
            if (event.target.value) {
              onSelectDate(event.target.value);
            }
          }}
          className="h-9 w-auto min-w-[150px] text-xs"
        />
      </div>
    </div>
  );
}
