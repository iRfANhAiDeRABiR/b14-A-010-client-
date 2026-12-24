import { SITE_CONFIG } from "@/constants/site";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import { formatTime } from "@/utils";

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DHAKA_TIMEZONE = SITE_CONFIG.timezone;

export interface GroupedAppointmentSlots {
  morning: AppointmentSlot[];
  afternoon: AppointmentSlot[];
  evening: AppointmentSlot[];
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Dhaka regardless of the visitor's device timezone.
 */
export function getDhakaTodayDateString(referenceDate: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: DHAKA_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(referenceDate);

    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;

    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback below if Intl fails
  }

  // Asia/Dhaka is permanently UTC+06:00 (no DST)
  const dhakaMs = referenceDate.getTime() + 6 * 60 * 60 * 1000;
  return new Date(dhakaMs).toISOString().slice(0, 10);
}

export function isValidDateString(value: string): boolean {
  const match = DATE_ONLY_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));

  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

export function parseDateStringParts(dateStr: string): {
  year: number;
  month: number;
  day: number;
} {
  const match = DATE_ONLY_PATTERN.exec(dateStr);
  if (!match) {
    const fallback = getDhakaTodayDateString();
    return parseDateStringParts(fallback);
  }

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function formatDatePartsToString(
  year: number,
  month: number,
  day: number
): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const { year, month, day } = parseDateStringParts(dateStr);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return formatDatePartsToString(
    utc.getUTCFullYear(),
    utc.getUTCMonth() + 1,
    utc.getUTCDate()
  );
}

export function getMonthStringFromDate(dateStr: string): string {
  const { year, month } = parseDateStringParts(dateStr);
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
}

export function shiftMonth(
  year: number,
  month: number,
  deltaMonths: number
): { year: number; month: number } {
  const utc = new Date(Date.UTC(year, month - 1 + deltaMonths, 1));
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
  };
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Returns 0 = Sunday .. 6 = Saturday for the 1st day of the given calendar month.
 */
export function getFirstWeekdayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
}

export function formatMonthHeading(year: number, month: number): string {
  const utc = new Date(Date.UTC(year, month - 1, 15, 12, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(utc);
}

/**
 * Formats a YYYY-MM-DD calendar date into a human-friendly heading such as
 * "Thursday, 24 December 2026" without timezone drift.
 */
export function formatDhakaDateHeading(dateStr: string): string {
  const { year, month, day } = parseDateStringParts(dateStr);
  const utcMidday = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(utcMidday);
}

export function formatDhakaShortDate(dateStr: string): string {
  const { year, month, day } = parseDateStringParts(dateStr);
  const utcMidday = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(utcMidday);
}

/**
 * Returns the 24-hour clock hour (0..23) of an ISO timestamp in Asia/Dhaka.
 */
export function getDhakaHour(isoTimestamp: string): number {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return 0;
  }

  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: DHAKA_TIMEZONE,
      hour: "2-digit",
      hour12: false,
    }).formatToParts(date);

    const hourStr = parts.find((p) => p.type === "hour")?.value;
    if (hourStr !== undefined) {
      const parsed = Number.parseInt(hourStr, 10);
      return parsed === 24 ? 0 : parsed;
    }
  } catch {
    // Fallback below
  }

  const dhakaMs = date.getTime() + 6 * 60 * 60 * 1000;
  return new Date(dhakaMs).getUTCHours();
}

export function isSlotInPast(
  slot: Pick<AppointmentSlot, "startAt">,
  referenceDate: Date = new Date()
): boolean {
  const start = new Date(slot.startAt);
  if (Number.isNaN(start.getTime())) {
    return true;
  }
  return start.getTime() <= referenceDate.getTime();
}

export function isSlotSelectable(
  slot: AppointmentSlot,
  referenceDate: Date = new Date()
): boolean {
  return slot.status === "available" && !isSlotInPast(slot, referenceDate);
}

export function getSlotDurationMinutes(
  slot: Pick<AppointmentSlot, "startAt" | "endAt">
): number {
  const start = new Date(slot.startAt).getTime();
  const end = new Date(slot.endAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return 0;
  }
  return Math.round((end - start) / 60000);
}

export function formatSlotTimeRange(
  slot: Pick<AppointmentSlot, "startAt" | "endAt">
): string {
  const startLabel = formatTime(slot.startAt);
  const endLabel = formatTime(slot.endAt);
  if (endLabel === "—") {
    return startLabel;
  }
  return `${startLabel} – ${endLabel}`;
}

/**
 * Groups consultation slots by Asia/Dhaka local hour:
 * - Morning: before 12:00 PM (< 12)
 * - Afternoon: 12:00 PM to before 5:00 PM (12..16)
 * - Evening: 5:00 PM and later (>= 17)
 *
 * Excludes past slots so expired times are never shown as bookable.
 */
export function groupSlotsByPeriod(
  slots: readonly AppointmentSlot[],
  referenceDate: Date = new Date()
): GroupedAppointmentSlots {
  const groups: GroupedAppointmentSlots = {
    morning: [],
    afternoon: [],
    evening: [],
  };

  const sorted = [...slots].sort(
    (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
  );

  for (const slot of sorted) {
    if (isSlotInPast(slot, referenceDate) || slot.status === "expired") {
      continue;
    }

    const hour = getDhakaHour(slot.startAt);
    if (hour < 12) {
      groups.morning.push(slot);
    } else if (hour < 17) {
      groups.afternoon.push(slot);
    } else {
      groups.evening.push(slot);
    }
  }

  return groups;
}
