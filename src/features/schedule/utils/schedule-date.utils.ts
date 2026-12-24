import {
  addDaysToDateString,
  formatDatePartsToString,
  formatDhakaDateHeading,
  formatDhakaShortDate,
  formatMonthHeading,
  getDaysInMonth,
  getDhakaTodayDateString,
  getFirstWeekdayOfMonth,
  getMonthStringFromDate,
  isValidDateString,
  parseDateStringParts,
  shiftMonth,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";

const HH_MM_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DHAKA_TIMEZONE = "Asia/Dhaka";

export {
  addDaysToDateString,
  formatDatePartsToString,
  formatDhakaDateHeading,
  formatDhakaShortDate,
  formatMonthHeading,
  getDaysInMonth,
  getDhakaTodayDateString,
  getFirstWeekdayOfMonth,
  getMonthStringFromDate,
  getSlotDateInDhaka,
  isValidDateString,
  parseDateStringParts,
  shiftMonth,
};

export function isValidHHmm(value: string): boolean {
  return HH_MM_PATTERN.test(value.trim());
}

export function parseHHmmToMinutes(value: string): number | null {
  const match = HH_MM_PATTERN.exec(value.trim());
  if (!match) {
    return null;
  }
  return Number.parseInt(match[1], 10) * 60 + Number.parseInt(match[2], 10);
}

export function formatMinutesToHHmm(totalMinutes: number): string | null {
  if (!Number.isInteger(totalMinutes) || totalMinutes < 0 || totalMinutes >= 1440) {
    return null;
  }
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Adds minutes to a HH:mm clock time on the same consultation date.
 * Returns null when the result crosses midnight (overnight slots are disallowed).
 */
export function addMinutesToHHmm(
  startHHmm: string,
  deltaMinutes: number
): string | null {
  const base = parseHHmmToMinutes(startHHmm);
  if (base === null) {
    return null;
  }
  return formatMinutesToHHmm(base + deltaMinutes);
}

export function calculateDurationMinutesFromHHmm(
  startHHmm: string,
  endHHmm: string
): number {
  const start = parseHHmmToMinutes(startHHmm);
  const end = parseHHmmToMinutes(endHHmm);
  if (start === null || end === null || end <= start) {
    return 0;
  }
  return end - start;
}

export function formatDurationLabel(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return "0 minutes";
  }
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (hours === 0) {
    return `${rem} ${rem === 1 ? "minute" : "minutes"}`;
  }
  const hourText = `${hours} ${hours === 1 ? "hour" : "hours"}`;
  if (rem === 0) {
    return hourText;
  }
  return `${hourText} ${rem} ${rem === 1 ? "minute" : "minutes"}`;
}

export function formatHHmmTo12h(value: string): string {
  const mins = parseHHmmToMinutes(value);
  if (mins === null) {
    return value;
  }
  const hour24 = Math.floor(mins / 60);
  const minute = mins % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
}

export function formatHHmmRange12h(startHHmm: string, endHHmm: string): string {
  return `${formatHHmmTo12h(startHHmm)} – ${formatHHmmTo12h(endHHmm)}`;
}

/**
 * Converts a doctor-entered YYYY-MM-DD + HH:mm pair in Asia/Dhaka (+06:00)
 * into an authoritative UTC ISO string without relying on browser device timezone.
 */
export function dhakaDateTimeToUtcIso(dateStr: string, hhMm: string): string {
  const cleanDate = dateStr.trim();
  const cleanTime = hhMm.trim();
  const parsed = new Date(`${cleanDate}T${cleanTime}:00+06:00`);
  return parsed.toISOString();
}

/**
 * Extracts exact 24-hour HH:mm string in Asia/Dhaka from an ISO timestamp.
 */
export function extractDhakaHHmm(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return "09:00";
  }

  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: DHAKA_TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);

    const h = parts.find((p) => p.type === "hour")?.value ?? "09";
    const m = parts.find((p) => p.type === "minute")?.value ?? "00";
    const safeH = h === "24" ? "00" : h;
    return `${safeH}:${m}`;
  } catch {
    const dhakaMs = date.getTime() + 6 * 60 * 60 * 1000;
    const d = new Date(dhakaMs);
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
  }
}

export function getDhakaMinutesFromMidnight(isoTimestamp: string): number {
  const hhmm = extractDhakaHHmm(isoTimestamp);
  return parseHHmmToMinutes(hhmm) ?? 0;
}

export function isPastDhakaDateTime(
  dateStr: string,
  hhMm: string,
  referenceDate: Date = new Date()
): boolean {
  if (!isValidDateString(dateStr) || !isValidHHmm(hhMm)) {
    return false;
  }
  const candidate = new Date(`${dateStr}T${hhMm}:00+06:00`);
  return candidate.getTime() <= referenceDate.getTime();
}

export function isSlotInPastByStartAt(
  startAtIso: string,
  referenceDate: Date = new Date()
): boolean {
  const ts = new Date(startAtIso).getTime();
  if (!Number.isFinite(ts)) {
    return true;
  }
  return ts <= referenceDate.getTime();
}
