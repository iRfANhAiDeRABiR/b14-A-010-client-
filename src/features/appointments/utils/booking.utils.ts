import {
  BOOKING_CONFLICT_CODES,
  type BookingConflictCode,
} from "@/constants/appointment";
import { SITE_CONFIG } from "@/constants/site";
import { isApiClientError } from "@/lib/api";

const DHAKA_TIMEZONE = SITE_CONFIG.timezone;

/**
 * Generates a unique client-side Idempotency-Key for a logical reservation request.
 */
export function generateIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `apt-${crypto.randomUUID()}`;
  }

  const randomPart = Math.random().toString(36).slice(2, 12);
  return `apt-${Date.now().toString(36)}-${randomPart}`;
}

export function isBookingConflictCode(
  code: string | undefined
): code is BookingConflictCode {
  if (!code) {
    return false;
  }
  return (BOOKING_CONFLICT_CODES as readonly string[]).includes(
    code.toUpperCase()
  );
}

/**
 * Detects backend slot collision / double-booking conflict responses (Challenge 02).
 */
export function isBookingConflictError(error: unknown): boolean {
  if (!isApiClientError(error)) {
    return false;
  }

  return (
    error.status === 409 ||
    error.status === 410 ||
    isBookingConflictCode(error.code)
  );
}

export function getBookingConflictMessage(error: unknown): string {
  if (!isApiClientError(error)) {
    return "This appointment time has just become unavailable. Please choose another available slot.";
  }

  const code = error.code?.toUpperCase();
  switch (code) {
    case "SLOT_ALREADY_BOOKED":
      return "This appointment time was just booked by another patient. Please choose another available slot.";
    case "SLOT_ON_HOLD":
      return "This appointment time is currently being held by another booking in progress. Please choose another available slot.";
    case "RESERVATION_EXPIRED":
      return "Your reservation hold has expired. Please select a new available appointment time.";
    case "SCHEDULE_CHANGED":
      return "The doctor's schedule has been updated. Please pick from the refreshed time slots below.";
    case "SLOT_UNAVAILABLE":
    default:
      return (
        error.message ||
        "This appointment time has just become unavailable. Please choose another available slot."
      );
  }
}

export function mapBookingMutationErrorMessage(error: unknown): string {
  if (!isApiClientError(error)) {
    return "Unable to reserve this appointment right now. Please try again.";
  }

  if (isBookingConflictError(error)) {
    return getBookingConflictMessage(error);
  }

  if (error.isNetworkError || error.status === 0 || error.status === 408) {
    return "Connection interrupted before confirmation was received. You can safely retry without creating a duplicate booking.";
  }

  if (error.status === 401) {
    return "Your session has expired. Please sign in again to complete your booking.";
  }

  if (error.status === 403) {
    return "Only patient accounts can reserve medical appointments.";
  }

  if (error.status === 404) {
    return "This doctor or consultation slot could not be found. Please choose another available time.";
  }

  if (error.status === 429) {
    return "Too many booking attempts in a short period. Please wait a moment before trying again.";
  }

  if (error.status >= 500) {
    return "CareSync booking service is temporarily unavailable. Your entered details have been kept—please try again shortly.";
  }

  return (
    error.message ||
    "Please review your appointment details and try again."
  );
}

/**
 * Extracts the YYYY-MM-DD calendar date of an ISO timestamp in Asia/Dhaka timezone.
 */
export function getSlotDateInDhaka(isoTimestamp: string): string | null {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: DHAKA_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);

    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;

    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback below
  }

  const dhakaMs = date.getTime() + 6 * 60 * 60 * 1000;
  return new Date(dhakaMs).toISOString().slice(0, 10);
}

/**
 * Calculates server-vs-client clock offset (ms) when `serverTime` is provided.
 */
export function computeServerClockOffsetMs(
  serverTime: string | null | undefined,
  referenceNowMs: number = Date.now()
): number {
  if (!serverTime) {
    return 0;
  }
  const serverMs = new Date(serverTime).getTime();
  if (!Number.isFinite(serverMs)) {
    return 0;
  }
  return serverMs - referenceNowMs;
}

/**
 * Computes remaining whole seconds strictly from the authoritative expiration timestamp.
 */
export function computeRemainingSeconds(
  reservationExpiresAt: string | null | undefined,
  clockOffsetMs = 0,
  nowMs: number = Date.now()
): number {
  if (!reservationExpiresAt) {
    return 0;
  }

  const expiresMs = new Date(reservationExpiresAt).getTime();
  if (!Number.isFinite(expiresMs)) {
    return 0;
  }

  const diffMs = expiresMs - (nowMs + clockOffsetMs);
  if (diffMs <= 0) {
    return 0;
  }

  return Math.ceil(diffMs / 1000);
}

export function formatCountdownClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatCountdownAccessible(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;

  if (clamped <= 0) {
    return "Reservation has expired";
  }
  if (minutes === 0) {
    return `${seconds} second${seconds === 1 ? "" : "s"} remaining`;
  }
  return `${minutes} minute${minutes === 1 ? "" : "s"} and ${seconds} second${seconds === 1 ? "" : "s"} remaining`;
}
