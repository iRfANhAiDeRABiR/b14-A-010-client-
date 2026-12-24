"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  addDaysToDateString,
  formatDatePartsToString,
  formatDhakaDateHeading,
  formatMonthHeading,
  getDaysInMonth,
  getDhakaTodayDateString,
  getFirstWeekdayOfMonth,
  parseDateStringParts,
  shiftMonth,
} from "@/features/appointments/utils/availability.utils";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
const MAX_MONTHS_AHEAD = 3;

export interface AppointmentCalendarProps {
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  onMonthChange?: (monthStr: string) => void;
  availableDates?: readonly string[];
  unavailableDates?: readonly string[];
  todayDateStr?: string;
}

export function AppointmentCalendar({
  selectedDate,
  onSelectDate,
  onMonthChange,
  availableDates = [],
  unavailableDates = [],
  todayDateStr,
}: AppointmentCalendarProps) {
  const todayStr = todayDateStr ?? getDhakaTodayDateString();
  const todayParts = parseDateStringParts(todayStr);
  const selectedParts = parseDateStringParts(selectedDate);

  const [displayMonth, setDisplayMonth] = React.useState<{
    year: number;
    month: number;
  }>(() => ({
    year: selectedParts.year,
    month: selectedParts.month,
  }));

  const [syncedSelectedDate, setSyncedSelectedDate] =
    React.useState(selectedDate);

  // Sync displayed month when parent jumps to a date in another month (e.g., Next Available Date)
  if (selectedDate !== syncedSelectedDate) {
    setSyncedSelectedDate(selectedDate);
    if (
      selectedParts.year !== displayMonth.year ||
      selectedParts.month !== displayMonth.month
    ) {
      setDisplayMonth({
        year: selectedParts.year,
        month: selectedParts.month,
      });
    }
  }

  const availableSet = React.useMemo(
    () => new Set(availableDates),
    [availableDates]
  );
  const unavailableSet = React.useMemo(
    () => new Set(unavailableDates),
    [unavailableDates]
  );

  const maxAllowedMonth = shiftMonth(
    todayParts.year,
    todayParts.month,
    MAX_MONTHS_AHEAD
  );

  const isAtMinMonth =
    displayMonth.year < todayParts.year ||
    (displayMonth.year === todayParts.year &&
      displayMonth.month <= todayParts.month);

  const isAtMaxMonth =
    displayMonth.year > maxAllowedMonth.year ||
    (displayMonth.year === maxAllowedMonth.year &&
      displayMonth.month >= maxAllowedMonth.month);

  const navigateMonth = (delta: number) => {
    const next = shiftMonth(displayMonth.year, displayMonth.month, delta);
    if (
      next.year < todayParts.year ||
      (next.year === todayParts.year && next.month < todayParts.month)
    ) {
      return;
    }
    if (
      next.year > maxAllowedMonth.year ||
      (next.year === maxAllowedMonth.year && next.month > maxAllowedMonth.month)
    ) {
      return;
    }

    setDisplayMonth(next);
    const monthKey = `${String(next.year).padStart(4, "0")}-${String(next.month).padStart(2, "0")}`;
    onMonthChange?.(monthKey);
  };

  const daysInMonth = getDaysInMonth(displayMonth.year, displayMonth.month);
  const firstWeekday = getFirstWeekdayOfMonth(
    displayMonth.year,
    displayMonth.month
  );

  const cells: Array<{ dateStr: string; day: number } | null> = [];
  for (let pad = 0; pad < firstWeekday; pad += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      dateStr: formatDatePartsToString(
        displayMonth.year,
        displayMonth.month,
        day
      ),
      day,
    });
  }

  const handleDayKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    dateStr: string
  ) => {
    let deltaDays = 0;

    if (event.key === "ArrowRight") {
      deltaDays = 1;
    } else if (event.key === "ArrowLeft") {
      deltaDays = -1;
    } else if (event.key === "ArrowDown") {
      deltaDays = 7;
    } else if (event.key === "ArrowUp") {
      deltaDays = -7;
    } else if (event.key === "PageDown") {
      event.preventDefault();
      navigateMonth(1);
      return;
    } else if (event.key === "PageUp") {
      event.preventDefault();
      navigateMonth(-1);
      return;
    } else {
      return;
    }

    event.preventDefault();
    const targetDate = addDaysToDateString(dateStr, deltaDays);
    if (targetDate < todayStr) {
      return;
    }

    const targetParts = parseDateStringParts(targetDate);
    if (
      targetParts.year > maxAllowedMonth.year ||
      (targetParts.year === maxAllowedMonth.year &&
        targetParts.month > maxAllowedMonth.month)
    ) {
      return;
    }

    if (
      targetParts.year !== displayMonth.year ||
      targetParts.month !== displayMonth.month
    ) {
      setDisplayMonth({ year: targetParts.year, month: targetParts.month });
      onMonthChange?.(
        `${String(targetParts.year).padStart(4, "0")}-${String(targetParts.month).padStart(2, "0")}`
      );
    }

    onSelectDate(targetDate);
  };

  return (
    <div className="space-y-3" aria-label="Appointment date calendar">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Select a Date
        </p>
        <span className="text-[11px] font-medium text-muted-foreground">
          Asia/Dhaka (BST)
        </span>
      </div>

      <div className="rounded-xl border border-border bg-background/60 p-3 dark:bg-surface-elevated/40">
        {/* Month Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={isAtMinMonth}
            onClick={() => navigateMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>

          <p
            aria-live="polite"
            className="text-sm font-semibold text-foreground"
          >
            {formatMonthHeading(displayMonth.year, displayMonth.month)}
          </p>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={isAtMaxMonth}
            onClick={() => navigateMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Weekday Headers */}
        <div
          role="row"
          className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold text-muted-foreground"
        >
          {WEEKDAY_LABELS.map((weekday) => (
            <span key={weekday} role="columnheader" className="py-1">
              {weekday}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div role="grid" aria-label="Calendar dates" className="grid grid-cols-7 gap-1">
          {cells.map((cell, index) => {
            if (!cell) {
              return <span key={`empty-${index}`} aria-hidden="true" />;
            }

            const isPast = cell.dateStr < todayStr;
            const isToday = cell.dateStr === todayStr;
            const isSelected = cell.dateStr === selectedDate;
            const hasSlots = availableSet.has(cell.dateStr);
            const isConfirmedUnavailable = unavailableSet.has(cell.dateStr);

            const statusNote = isPast
              ? "Past date, unavailable"
              : hasSlots
                ? "Appointments available"
                : isConfirmedUnavailable
                  ? "No appointments available"
                  : "";

            const ariaLabel = [
              formatDhakaDateHeading(cell.dateStr),
              isToday ? "Today" : "",
              statusNote,
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <button
                key={cell.dateStr}
                type="button"
                disabled={isPast}
                aria-label={ariaLabel}
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                onClick={() => onSelectDate(cell.dateStr)}
                onKeyDown={(event) => handleDayKeyDown(event, cell.dateStr)}
                className={cn(
                  "relative flex h-9 w-full flex-col items-center justify-center rounded-lg text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isPast &&
                    "cursor-not-allowed text-muted-foreground/40 line-through decoration-muted-foreground/30",
                  !isPast &&
                    !isSelected &&
                    !isConfirmedUnavailable &&
                    "cursor-pointer text-foreground hover:bg-accent hover:text-accent-foreground",
                  !isPast &&
                    !isSelected &&
                    isConfirmedUnavailable &&
                    "cursor-pointer text-muted-foreground/75 hover:bg-muted/70",
                  isToday &&
                    !isSelected &&
                    "ring-1 ring-primary/50 font-semibold text-primary",
                  isSelected &&
                    "bg-primary font-semibold text-primary-foreground shadow-2xs"
                )}
              >
                <span>{cell.day}</span>
                {!isPast && hasSlots ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 size-1 rounded-full",
                      isSelected ? "bg-primary-foreground" : "bg-primary"
                    )}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {availableDates.length > 0 ? (
          <div className="mt-3 flex items-center gap-3 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-primary"
              />
              <span>Available slots</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-xs border border-primary/50"
              />
              <span>Today</span>
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
