import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import type {
  ConsultationSlot,
  SlotStatus,
} from "@/features/schedule/types/slot.types";
import {
  addDaysToDateString,
  formatDatePartsToString,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  parseDateStringParts,
} from "@/features/schedule/utils/schedule-date.utils";

export interface CalendarGridCell {
  dateStr: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

export interface MonthCalendarGrid {
  year: number;
  month: number;
  rangeStart: string;
  rangeEnd: string;
  cells: CalendarGridCell[];
}

export interface DaySlotSummary {
  available: number;
  held: number;
  booked: number;
  cancelled: number;
  total: number;
}

/**
 * Computes a complete Sunday–Saturday calendar grid covering the selected month
 * including adjacent leading and trailing dates so month view can issue one range query.
 */
export function buildMonthCalendarGrid(anchorDateStr: string): MonthCalendarGrid {
  const { year, month } = parseDateStringParts(anchorDateStr);
  const firstWeekday = getFirstWeekdayOfMonth(year, month);
  const totalDays = getDaysInMonth(year, month);
  const firstOfMonth = formatDatePartsToString(year, month, 1);

  const cellCount = Math.ceil((firstWeekday + totalDays) / 7) * 7;
  const cells: CalendarGridCell[] = [];

  for (let i = 0; i < cellCount; i += 1) {
    const offset = i - firstWeekday;
    const dateStr = addDaysToDateString(firstOfMonth, offset);
    const parts = parseDateStringParts(dateStr);
    cells.push({
      dateStr,
      dayNumber: parts.day,
      inCurrentMonth: parts.year === year && parts.month === month,
    });
  }

  return {
    year,
    month,
    rangeStart: cells[0]?.dateStr ?? firstOfMonth,
    rangeEnd: cells[cells.length - 1]?.dateStr ?? firstOfMonth,
    cells,
  };
}

/**
 * Returns the 7-day Sunday–Saturday week containing anchorDateStr in YYYY-MM-DD.
 */
export function getWeekDateRange(anchorDateStr: string): {
  days: string[];
  dateFrom: string;
  dateTo: string;
} {
  const { year, month, day } = parseDateStringParts(anchorDateStr);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const sunday = addDaysToDateString(anchorDateStr, -weekday);
  const days = Array.from({ length: 7 }, (_, idx) =>
    addDaysToDateString(sunday, idx)
  );

  return {
    days,
    dateFrom: days[0],
    dateTo: days[6],
  };
}

export function groupSlotsByDhakaDate(
  slots: readonly ConsultationSlot[]
): Map<string, ConsultationSlot[]> {
  const map = new Map<string, ConsultationSlot[]>();

  const sorted = [...slots].sort(
    (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
  );

  for (const slot of sorted) {
    const dateKey = getSlotDateInDhaka(slot.startAt);
    if (!dateKey) {
      continue;
    }
    const existing = map.get(dateKey);
    if (existing) {
      existing.push(slot);
    } else {
      map.set(dateKey, [slot]);
    }
  }

  return map;
}

export function summarizeSlotsByStatus(
  slots: readonly ConsultationSlot[]
): DaySlotSummary {
  const counts: Record<SlotStatus, number> = {
    available: 0,
    held: 0,
    booked: 0,
    cancelled: 0,
  };

  for (const slot of slots) {
    counts[slot.status] = (counts[slot.status] ?? 0) + 1;
  }

  return {
    ...counts,
    total: slots.length,
  };
}
