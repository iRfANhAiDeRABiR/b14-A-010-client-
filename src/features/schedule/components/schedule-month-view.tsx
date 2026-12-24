"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { CalendarDayCell } from "@/features/schedule/components/calendar-day-cell";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  buildMonthCalendarGrid,
  groupSlotsByDhakaDate,
  summarizeSlotsByStatus,
} from "@/features/schedule/utils/calendar.utils";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export interface ScheduleMonthViewProps {
  selectedDate: string;
  todayStr: string;
  slots: readonly ConsultationSlot[];
  canManageSlots: boolean;
  onSelectDate: (dateStr: string) => void;
  onOpenDayView: (dateStr: string) => void;
  onQuickCreate: (dateStr: string) => void;
  onSelectSlot: (slot: ConsultationSlot) => void;
}

export function ScheduleMonthView({
  selectedDate,
  todayStr,
  slots,
  canManageSlots,
  onSelectDate,
  onOpenDayView,
  onQuickCreate,
  onSelectSlot,
}: ScheduleMonthViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const grid = React.useMemo(
    () => buildMonthCalendarGrid(selectedDate),
    [selectedDate]
  );
  const slotsByDate = React.useMemo(
    () => groupSlotsByDhakaDate(slots),
    [slots]
  );

  return (
    <motion.div
      key={`${grid.year}-${grid.month}`}
      initial={prefersReducedMotion ? false : { opacity: 0.7 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-3"
    >
      {/* Desktop & Tablet Full 7-Column Calendar */}
      <div
        role="grid"
        aria-label="Monthly consultation schedule"
        className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs md:block"
      >
        <div
          role="row"
          className="grid grid-cols-7 border-b border-border bg-muted/45 text-center text-xs font-semibold tracking-wide text-muted-foreground uppercase"
        >
          {WEEKDAYS.map((day) => (
            <div key={day} role="columnheader" className="py-2.5">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {grid.cells.map((cell) => {
            const daySlots = slotsByDate.get(cell.dateStr) ?? [];
            return (
              <CalendarDayCell
                key={cell.dateStr}
                cell={cell}
                slots={daySlots}
                isToday={cell.dateStr === todayStr}
                isSelected={cell.dateStr === selectedDate}
                isPastDate={cell.dateStr < todayStr}
                canCreate={canManageSlots}
                onSelectDate={onSelectDate}
                onOpenDayView={onOpenDayView}
                onQuickCreate={onQuickCreate}
                onSelectSlot={onSelectSlot}
              />
            );
          })}
        </div>
      </div>

      {/* Mobile Compact Month Grid (Zero Horizontal Overflow) */}
      <div className="rounded-2xl border border-border bg-card p-3 shadow-2xs md:hidden">
        <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-semibold text-muted-foreground uppercase">
          {WEEKDAYS.map((day) => (
            <span key={day} className="py-1">
              {day.slice(0, 2)}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {grid.cells.map((cell) => {
            const daySlots = slotsByDate.get(cell.dateStr) ?? [];
            const summary = summarizeSlotsByStatus(daySlots);
            const isSelected = cell.dateStr === selectedDate;
            const isToday = cell.dateStr === todayStr;

            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => onSelectDate(cell.dateStr)}
                aria-current={isToday ? "date" : undefined}
                aria-label={`${cell.dateStr}${summary.total > 0 ? `, ${summary.total} slots` : ""}`}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center rounded-xl border p-1 text-xs font-medium transition-colors",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : isToday
                      ? "border-primary/40 bg-accent text-foreground"
                      : cell.inCurrentMonth
                        ? "border-transparent bg-card text-foreground hover:bg-muted/50"
                        : "border-transparent bg-transparent text-muted-foreground/60"
                )}
              >
                <span>{cell.dayNumber}</span>
                {summary.total > 0 ? (
                  <span className="mt-0.5 flex items-center gap-0.5">
                    {summary.available > 0 ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full",
                          isSelected ? "bg-white" : "bg-success"
                        )}
                      />
                    ) : null}
                    {summary.booked > 0 ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full",
                          isSelected ? "bg-white/80" : "bg-info"
                        )}
                      />
                    ) : null}
                    {summary.held > 0 ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full",
                          isSelected ? "bg-white/60" : "bg-warning"
                        )}
                      />
                    ) : null}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
