import { describe, expect, it } from "vitest";

import { bookingFormSchema } from "@/features/appointments/schemas/booking.schema";
import {
  canCancelPendingReservation,
  canInitiatePaymentForReservation,
  isConfirmedPaidAppointment,
  isPendingUnpaidReservation,
} from "@/features/appointments/utils/appointment-status.utils";
import {
  computeRemainingSeconds,
  computeServerClockOffsetMs,
  formatCountdownClock,
  generateIdempotencyKey,
  getBookingConflictMessage,
  getSlotDateInDhaka,
  isBookingConflictError,
} from "@/features/appointments/utils/booking.utils";
import { canRoleAccessPath } from "@/features/auth/utils/auth.utils";
import { ApiClientError } from "@/lib/api";

describe("Booking Zod validation schema & multilingual support", () => {
  it("accepts valid English and Bangla consultation symptoms with optional medical history", () => {
    const english = bookingFormSchema.safeParse({
      consultationMode: "Online",
      appointmentDate: "2026-12-27",
      slotId: "slot-101",
      symptoms: "Mild fever and dry cough for three days.",
      medicalHistory: "Seasonal asthma.",
      confirmationAccepted: true,
    });
    expect(english.success).toBe(true);

    const bangla = bookingFormSchema.safeParse({
      consultationMode: "In-Person",
      appointmentDate: "2026-12-27",
      slotId: "slot-102",
      symptoms: "গত তিন দিন ধরে হালকা জ্বর এবং মাথাব্যথা অনুভব করছি।",
      medicalHistory: "",
      confirmationAccepted: true,
    });
    expect(bangla.success).toBe(true);
  });

  it("rejects empty symptoms, excessive lengths, missing slotId, and unchecked confirmation", () => {
    expect(
      bookingFormSchema.safeParse({
        consultationMode: "Online",
        appointmentDate: "2026-12-27",
        slotId: "",
        symptoms: "Valid symptoms description",
        confirmationAccepted: true,
      }).success
    ).toBe(false);

    expect(
      bookingFormSchema.safeParse({
        consultationMode: "Online",
        appointmentDate: "2026-12-27",
        slotId: "slot-1",
        symptoms: "a".repeat(2001),
        confirmationAccepted: true,
      }).success
    ).toBe(false);

    expect(
      bookingFormSchema.safeParse({
        consultationMode: "Online",
        appointmentDate: "2026-12-27",
        slotId: "slot-1",
        symptoms: "Valid symptoms description",
        medicalHistory: "h".repeat(2001),
        confirmationAccepted: true,
      }).success
    ).toBe(false);

    expect(
      bookingFormSchema.safeParse({
        consultationMode: "Online",
        appointmentDate: "2026-12-27",
        slotId: "slot-1",
        symptoms: "Valid symptoms description",
        confirmationAccepted: false,
      }).success
    ).toBe(false);
  });
});

describe("Booking utilities, Challenge 02 conflict detection & timezone countdown", () => {
  it("detects HTTP 409 and documented Challenge 02 conflict codes cleanly", () => {
    const bookedErr = new ApiClientError({
      status: 409,
      code: "SLOT_ALREADY_BOOKED",
      message: "This appointment slot is no longer available",
    });
    expect(isBookingConflictError(bookedErr)).toBe(true);
    expect(getBookingConflictMessage(bookedErr)).toMatch(/another patient/i);

    const holdErr = new ApiClientError({
      status: 409,
      code: "SLOT_ON_HOLD",
      message: "Slot held",
    });
    expect(isBookingConflictError(holdErr)).toBe(true);
    expect(getBookingConflictMessage(holdErr)).toMatch(/currently being held/i);

    const serverErr = new ApiClientError({
      status: 500,
      message: "Internal error",
    });
    expect(isBookingConflictError(serverErr)).toBe(false);
  });

  it("extracts Asia/Dhaka date accurately across UTC midnight boundaries", () => {
    // 2026-12-26T20:30:00Z is 2026-12-27 02:30 AM in Asia/Dhaka (+06:00)
    expect(getSlotDateInDhaka("2026-12-26T20:30:00.000Z")).toBe("2026-12-27");
    expect(getSlotDateInDhaka("2026-12-27T10:00:00+06:00")).toBe("2026-12-27");
  });

  it("calculates server-offset countdown seconds accurately and generates unique idempotency keys", () => {
    const nowMs = Date.parse("2026-12-27T10:00:00.000Z");
    // Server clock is 30s ahead of client
    const offsetMs = computeServerClockOffsetMs(
      "2026-12-27T10:00:30.000Z",
      nowMs
    );
    expect(offsetMs).toBe(30_000);

    // Expires at 10:10:00Z -> relative to server time 10:00:30Z, 9m30s (570s) remain
    const remaining = computeRemainingSeconds(
      "2026-12-27T10:10:00.000Z",
      offsetMs,
      nowMs
    );
    expect(remaining).toBe(570);
    expect(formatCountdownClock(remaining)).toBe("09:30");

    const k1 = generateIdempotencyKey();
    const k2 = generateIdempotencyKey();
    expect(k1).toMatch(/^apt-/);
    expect(k1).not.toBe(k2);
  });

  it("keeps appointmentStatus, paymentStatus, and consultationProgress strictly separate", () => {
    const pendingUnpaid = {
      appointmentStatus: "Pending" as const,
      paymentStatus: "Unpaid" as const,
      consultationProgress: "Pending" as const,
    };
    expect(isPendingUnpaidReservation(pendingUnpaid)).toBe(true);
    expect(isConfirmedPaidAppointment(pendingUnpaid)).toBe(false);
    expect(canCancelPendingReservation(pendingUnpaid, false)).toBe(true);
    expect(canCancelPendingReservation(pendingUnpaid, true)).toBe(false);
    expect(canInitiatePaymentForReservation(pendingUnpaid, false)).toBe(true);
    expect(canInitiatePaymentForReservation(pendingUnpaid, true)).toBe(false);

    const confirmedPaid = {
      appointmentStatus: "Confirmed" as const,
      paymentStatus: "Paid" as const,
      consultationProgress: "Pending" as const,
    };
    expect(isConfirmedPaidAppointment(confirmedPaid)).toBe(true);
    expect(canCancelPendingReservation(confirmedPaid, false)).toBe(false);
    expect(canInitiatePaymentForReservation(confirmedPaid, false)).toBe(false);
  });

  it("restricts /book/* and /booking/* routes exclusively to patient role", () => {
    expect(canRoleAccessPath("patient", "/book/doc-1")).toBe(true);
    expect(canRoleAccessPath("patient", "/booking/apt-1")).toBe(true);
    expect(canRoleAccessPath("operator", "/book/doc-1")).toBe(false);
    expect(canRoleAccessPath("operator", "/booking/apt-1")).toBe(false);
    expect(canRoleAccessPath("admin", "/book/doc-1")).toBe(false);
    expect(canRoleAccessPath("admin", "/booking/apt-1")).toBe(false);
  });
});
