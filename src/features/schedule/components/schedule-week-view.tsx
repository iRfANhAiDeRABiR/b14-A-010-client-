"use client";

import * as React from "react";
import { Hospital, Plus, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SlotStatusBadge } from "@/features/schedule/components/slot-status-badge";
import type {
  ConsultationSlot,
  SlotStatus,
} from "@/features/schedule/types/slot.types";
import {
  getWeekDateRange,
  groupSlotsByDhakaDate,
} from "@/features/schedule/utils/calendar.utils";
import {
  extractDhakaHHmm,
  formatDhakaShortDate,
  formatHHmmRange12h,
  formatHHmmTo12h,
  getDhakaMinutesFromMidnight,
  parseDateStringParts,
} from "@/features/schedule/utils/schedule-date.utils";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils";

const PIXELS_PER_HOUR = 64;

const WEEK_BLOCK_COLORS: Record<SlotStatus, string> = {
  available:
    "border-success-border bg-success-subtle/90 text-foreground hover:bg-success-subtle",
  held: "border-warning-border bg-warning-subtle/90 text-foreground hover:bg-warning-subtle",
  booked: "border-info-border bg-info-subtle/90 text-foreground hover:bg-info-subtle",
  cancelled:
    "border-border bg-muted/75 text-muted-foreground line-through hover:bg-muted",
};

function getWeekdayShort(dateStr: string): string {
  const { year, month, day } = parseDateStringParts(dateStr);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(new Date(Date.UTC(year, month - 1, day, 12, 0, 0)));
}

export interface ScheduleWeekViewProps {
  selectedDate: string;
  todayStr: string;
  slots: readonly ConsultationSlot[];
  canManageSlots: boolean;
  onSelectDate: (dateStr: string) => void;
  onQuickCreate: (dateStr: string, startHHmm?: string) => void;
  onSelectSlot: (slot: ConsultationSlot) => void;
}

export function ScheduleWeekView({
  selectedDate,
  todayStr,
  slots,
  canManageSlots,
  onSelectDate,
  onQuickCreate,
  onSelectSlot,
}: ScheduleWeekViewProps) {
  const week = React.useMemo(
    () => getWeekDateRange(selectedDate),
    [selectedDate]
  );
  const slotsByDate = React.useMemo(
    () => groupSlotsByDhakaDate(slots),
    [slots]
  );

  // Dynamically determine hour range covering all events cleanly (default 08:00–20:00)
  const { startHour, endHour } = React.useMemo(() => {
    let minH = 8;
    let maxH = 20;

    for (const slot of slots) {
      const startMins = getDhakaMinutesFromMidnight(slot.startAt);
      const endMins = getDhakaMinutesFromMidnight(slot.endAt);
      minH = Math.min(minH, Math.floor(startMins / 60));
      maxH = Math.max(maxH, Math.min(23, Math.ceil(endMins / 60)));
    }

    return { startHour: minH, endHour: maxH };
  }, [slots]);

  const hours = React.useMemo(
    () =>
      Array.from(
        { length: endHour - startHour + 1 },
        (_, index) => startHour + index
      ),
    [endHour, startHour]
  );

  const gridStartMinutes = startHour * 60;
  const totalHeightPx = hours.length * PIXELS_PER_HOUR;

  return (
    <div className="space-y-4">
      {/* Desktop / Tablet Proportional Time-Grid Weekly View */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs md:block">
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            {/* Sticky Day Columns Header */}
            <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))] border-b border-border bg-muted/45">
              <div className="px-2 py-3 text-center text-[11px] font-semibold text-muted-foreground uppercase">
                Time
              </div>
              {week.days.map((dayStr) => {
                const { day } = parseDateStringParts(dayStr);
                const isToday = dayStr === todayStr;
                const isSelected = dayStr === selectedDate;
                return (
                  <button
                    key={dayStr}
                    type="button"
                    onClick={() => onSelectDate(dayStr)}
                    aria-current={isToday ? "date" : undefined}
                    className={cn(
                      "flex flex-col items-center border-l border-border/80 py-2 text-xs transition-colors hover:bg-muted/60",
                      isSelected && "bg-accent/65"
                    )}
                  >
                    <span className="text-[11px] font-medium text-muted-foreground uppercase">
                      {getWeekdayShort(dayStr)}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 inline-flex size-6 items-center justify-center rounded-full font-semibold",
                        isToday
                          ? "bg-primary text-primary-foreground"
                          : isSelected
                            ? "bg-navy text-white dark:bg-primary dark:text-primary-foreground"
                            : "text-foreground"
                      )}
                    >
                      {day}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Proportional Time Slots Area */}
            <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))]">
              {/* Left Hour Gutter */}
              <div
                style={{ height: totalHeightPx }}
                className="relative border-r border-border/80 bg-muted/20"
              >
                {hours.map((hour) => {
                  const hhmm = `${String(hour).padStart(2, "0")}:00`;
                  return (
                    <div
                      key={hour}
                      style={{ height: PIXELS_PER_HOUR }}
                      className="flex items-start justify-end border-b border-border/60 pr-2 pt-1 text-[11px] font-medium text-muted-foreground"
                    >
                      {formatHHmmTo12h(hhmm)}
                    </div>
                  );
                })}
              </div>

              {/* 7 Day Columns */}
              {week.days.map((dayStr) => {
                const daySlots = slotsByDate.get(dayStr) ?? [];
                const isPastDate = dayStr < todayStr;

                return (
                  <div
                    key={dayStr}
                    style={{ height: totalHeightPx }}
                    className={cn(
                      "relative border-l border-border/80",
                      dayStr === selectedDate && "bg-accent/20"
                    )}
                  >
                    {/* Hourly Clickable Guide Slots */}
                    {hours.map((hour) => {
                      const hhmm = `${String(hour).padStart(2, "0")}:00`;
                      const canClickHour = canManageSlots && !isPastDate;
                      return (
                        <button
                          key={hour}
                          type="button"
                          disabled={!canClickHour}
                          onClick={() => {
                            if (canClickHour) {
                              onQuickCreate(dayStr, hhmm);
                            }
                          }}
                          aria-label={
                            canClickHour
                              ? `Prefill consultation slot on ${dayStr} at ${formatHHmmTo12h(hhmm)}`
                              : `${dayStr} ${formatHHmmTo12h(hhmm)}`
                          }
                          style={{ height: PIXELS_PER_HOUR }}
                          className={cn(
                            "block w-full border-b border-border/50 text-left outline-none",
                            canClickHour &&
                              "hover:bg-accent/40 focus-visible:bg-accent/50"
                          )}
                        />
                      );
                    })}

                    {/* Positioned Event Blocks Supporting Arbitrary Start/End Minutes */}
                    {daySlots.map((slot) => {
                      const startMins = getDhakaMinutesFromMidnight(slot.startAt);
                      const endMins = getDhakaMinutesFromMidnight(slot.endAt);
                      const topPx = Math.max(
                        0,
                        ((startMins - gridStartMinutes) / 60) * PIXELS_PER_HOUR
                      );
                      const durationMins = Math.max(15, endMins - startMins);
                      const heightPx = Math.max(
                        34,
                        (durationMins / 60) * PIXELS_PER_HOUR - 4
                      );
                      const start12 = formatHHmmTo12h(
                        extractDhakaHHmm(slot.startAt)
                      );

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => onSelectSlot(slot)}
                          style={{ top: topPx + 2, height: heightPx }}
                          aria-label={`${slot.consultationMode} consultation, ${formatHHmmRange12h(extractDhakaHHmm(slot.startAt), extractDhakaHHmm(slot.endAt))}, ${slot.status}`}
                          className={cn(
                            "absolute inset-x-1 z-10 overflow-hidden rounded-lg border px-1.5 py-1 text-left text-[11px] shadow-2xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            WEEK_BLOCK_COLORS[slot.status]
                          )}
                        >
                          <p className="flex items-center gap-1 truncate font-semibold">
                            {slot.consultationMode === "Online" ? (
                              <Video className="size-3 shrink-0 text-primary" aria-hidden="true" />
                            ) : (
                              <Hospital className="size-3 shrink-0 text-primary" aria-hidden="true" />
                            )}
                            <span className="truncate">{start12}</span>
                          </p>
                          <p className="truncate text-[10px] text-muted-foreground">
                            {slot.status} · {formatCurrency(slot.consultationFee)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Compact Weekly Agenda (Zero Horizontal Page Overflow) */}
      <div className="space-y-3 md:hidden">
        {week.days.map((dayStr) => {
          const daySlots = slotsByDate.get(dayStr) ?? [];
          const isSelected = dayStr === selectedDate;
          const isToday = dayStr === todayStr;
          const isPast = dayStr < todayStr;

          return (
            <section
              key={dayStr}
              className={cn(
                "space-y-2.5 rounded-2xl border bg-card p-3.5 shadow-2xs",
                isSelected ? "border-primary/50 bg-accent/25" : "border-border"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectDate(dayStr)}
                  className="text-left"
                >
                  <span className="font-heading text-sm font-semibold text-foreground">
                    {formatDhakaShortDate(dayStr)}
                  </span>
                  {isToday ? (
                    <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      Today
                    </span>
                  ) : null}
                </button>

                {canManageSlots && !isPast ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onQuickCreate(dayStr)}
                    className="h-7 gap-1 px-2 text-xs text-primary"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </Button>
                ) : null}
              </div>

              {daySlots.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No consultation slots scheduled.
                </p>
              ) : (
                <div className="space-y-2">
                  {daySlots.map((slot) => {
                    const startHHmm = extractDhakaHHmm(slot.startAt);
                    const endHHmm = extractDhakaHHmm(slot.endAt);
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => onSelectSlot(slot)}
                        className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-background/60 p-2.5 text-left text-xs transition-colors hover:border-primary/35"
                      >
                        <div className="space-y-0.5">
                          <p className="font-semibold text-foreground">
                            {formatHHmmRange12h(startHHmm, endHHmm)}
                          </p>
                          <p className="text-muted-foreground">
                            {slot.consultationMode} ·{" "}
                            {formatCurrency(slot.consultationFee)}
                          </p>
                        </div>
                        <SlotStatusBadge status={slot.status} />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
