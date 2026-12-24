export interface BookingStepDefinition {
  index: 0 | 1 | 2 | 3;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
}

export const BOOKING_STEPS: readonly BookingStepDefinition[] = [
  {
    index: 0,
    code: "01",
    title: "Appointment",
    shortTitle: "Appointment",
    description: "Select consultation mode, date, and available time",
  },
  {
    index: 1,
    code: "02",
    title: "Patient Details",
    shortTitle: "Patient",
    description: "Review contact info and add consultation notes",
  },
  {
    index: 2,
    code: "03",
    title: "Review",
    shortTitle: "Review",
    description: "Verify appointment details and consultation fee",
  },
  {
    index: 3,
    code: "04",
    title: "Payment",
    shortTitle: "Payment",
    description: "Confirm pending reservation and prepare payment",
  },
] as const;

export const BOOKING_FIELD_LIMITS = {
  SYMPTOMS_MIN: 5,
  SYMPTOMS_MAX: 2000,
  MEDICAL_HISTORY_MAX: 2000,
} as const;

export const BOOKING_CONFLICT_CODES = [
  "SLOT_ALREADY_BOOKED",
  "SLOT_UNAVAILABLE",
  "SLOT_ON_HOLD",
  "RESERVATION_EXPIRED",
  "SCHEDULE_CHANGED",
] as const;

export type BookingConflictCode = (typeof BOOKING_CONFLICT_CODES)[number];

/**
 * Threshold in seconds below which the countdown transitions to warning emphasis.
 */
export const RESERVATION_WARNING_THRESHOLD_SECONDS = 120;

/**
 * Controlled visible-tab polling interval during Step 1 slot selection.
 */
export const BOOKING_AVAILABILITY_POLL_INTERVAL_MS = 45_000;

/**
 * Default temporary hold lifetime used ONLY in isolated development preview mode.
 * Production always uses the authoritative server-provided `reservationExpiresAt`.
 */
export const DEV_PREVIEW_RESERVATION_TTL_MS = 10 * 60 * 1000;
