import { describe, expect, it } from "vitest";

import { createSlotFormSchema } from "@/features/schedule/schemas/slot.schema";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  buildMonthCalendarGrid,
  getWeekDateRange,
} from "@/features/schedule/utils/calendar.utils";
import {
  addDaysToDateString,
  calculateDurationMinutesFromHHmm,
  dhakaDateTimeToUtcIso,
  extractDhakaHHmm,
  formatDurationLabel,
  getDhakaTodayDateString,
} from "@/features/schedule/utils/schedule-date.utils";
import { findSlotOverlapConflict } from "@/features/schedule/utils/slot-collision";
import {
  canDeleteConsultationSlot,
  canEditConsultationSlot,
  resolveOperatorScheduleEligibility,
} from "@/features/schedule/utils/slot-validation";

function makeActiveSlot(
  overrides: Partial<ConsultationSlot> = {}
): ConsultationSlot {
  const dateStr = addDaysToDateString(getDhakaTodayDateString(), 3);
  return {
    id: "slot-existing-1",
    doctorId: "doc-1",
    doctorName: "Dr. Ayesha Rahman",
    clinicId: "clinic-1",
    clinicName: "Square Hospitals Ltd.",
    startAt: dhakaDateTimeToUtcIso(dateStr, "10:00"),
    endAt: dhakaDateTimeToUtcIso(dateStr, "10:30"),
    consultationFee: 1200,
    consultationMode: "In-Person",
    status: "available",
    ...overrides,
  };
}

describe("Mandatory Technical Challenge 02 — Half-Open Slot Collision Prevention (All 10 Cases)", () => {
  const targetDate = addDaysToDateString(getDhakaTodayDateString(), 3);
  const differentDate = addDaysToDateString(getDhakaTodayDateString(), 4);
  const existingSlots = [makeActiveSlot()];
  const schema = createSlotFormSchema({ supportedModes: ["In-Person", "Online"] });

  it("Test Case 01 — Exact duplicate (10:00 AM – 10:30 AM): REJECT", () => {
    const result = findSlotOverlapConflict({
      date: targetDate,
      startTime: "10:00",
      endTime: "10:30",
      existingSlots,
    });
    expect(result.hasConflict).toBe(true);
    expect(result.conflictingSlot?.id).toBe("slot-existing-1");
  });

  it("Test Case 02 — Partial overlap from left (09:45 AM – 10:15 AM): REJECT", () => {
    const result = findSlotOverlapConflict({
      date: targetDate,
      startTime: "09:45",
      endTime: "10:15",
      existingSlots,
    });
    expect(result.hasConflict).toBe(true);
  });

  it("Test Case 03 — Partial overlap from right (10:15 AM – 10:45 AM): REJECT", () => {
    const result = findSlotOverlapConflict({
      date: targetDate,
      startTime: "10:15",
      endTime: "10:45",
      existingSlots,
    });
    expect(result.hasConflict).toBe(true);
  });

  it("Test Case 04 — Existing slot contained (09:30 AM – 11:00 AM): REJECT", () => {
    const result = findSlotOverlapConflict({
      date: targetDate,
      startTime: "09:30",
      endTime: "11:00",
      existingSlots,
    });
    expect(result.hasConflict).toBe(true);
  });

  it("Test Case 05 — New slot contained (10:05 AM – 10:20 AM): REJECT", () => {
    const result = findSlotOverlapConflict({
      date: targetDate,
      startTime: "10:05",
      endTime: "10:20",
      existingSlots,
    });
    expect(result.hasConflict).toBe(true);
  });

  it("Test Case 06 — Adjacent before (09:30 AM – 10:00 AM): ALLOW", () => {
    const result = findSlotOverlapConflict({
      date: targetDate,
      startTime: "09:30",
      endTime: "10:00",
      existingSlots,
    });
    expect(result.hasConflict).toBe(false);
  });

  it("Test Case 07 — Adjacent after (10:30 AM – 11:00 AM): ALLOW", () => {
    const result = findSlotOverlapConflict({
      date: targetDate,
      startTime: "10:30",
      endTime: "11:00",
      existingSlots,
    });
    expect(result.hasConflict).toBe(false);
  });

  it("Test Case 08 — Different future date (10:00 AM – 10:30 AM): ALLOW", () => {
    const result = findSlotOverlapConflict({
      date: differentDate,
      startTime: "10:00",
      endTime: "10:30",
      existingSlots,
    });
    expect(result.hasConflict).toBe(false);
  });

  it("Test Case 09 — Different consultation mode at overlapping time (Online vs In-Person): REJECT", () => {
    const candidateValid = schema.safeParse({
      date: targetDate,
      startTime: "10:00",
      endTime: "10:30",
      consultationFee: 1000,
      consultationMode: "Online",
    });
    expect(candidateValid.success).toBe(true);

    const conflict = findSlotOverlapConflict({
      date: targetDate,
      startTime: "10:00",
      endTime: "10:30",
      existingSlots,
    });
    expect(conflict.hasConflict).toBe(true);
  });

  it("Test Case 10 — Invalid interval (11:00 AM – 10:00 AM): REJECT", () => {
    const checked = schema.safeParse({
      date: targetDate,
      startTime: "11:00",
      endTime: "10:00",
      consultationFee: 1200,
      consultationMode: "In-Person",
    });
    expect(checked.success).toBe(false);
  });

  it("excludes the current slot on Edit (fee-only change allowed) and ignores cancelled slots while blocking held/booked", () => {
    const selfExcluded = findSlotOverlapConflict({
      date: targetDate,
      startTime: "10:00",
      endTime: "10:30",
      existingSlots,
      excludeSlotId: "slot-existing-1",
    });
    expect(selfExcluded.hasConflict).toBe(false);

    const cancelledOnly = [makeActiveSlot({ status: "cancelled" })];
    expect(
      findSlotOverlapConflict({
        date: targetDate,
        startTime: "10:00",
        endTime: "10:30",
        existingSlots: cancelledOnly,
      }).hasConflict
    ).toBe(false);

    const heldExisting = [makeActiveSlot({ status: "held" })];
    expect(
      findSlotOverlapConflict({
        date: targetDate,
        startTime: "10:15",
        endTime: "10:45",
        existingSlots: heldExisting,
      }).hasConflict
    ).toBe(true);
  });
});

describe("Slot Validation, Dhaka Timezone Conversion, Duration & Calendar Grid", () => {
  it("validates past dates, past times on today in Dhaka, consultation fees, and profile modes", () => {
    const fixedNow = new Date("2026-12-28T10:30:00+06:00");
    const schema = createSlotFormSchema({
      supportedModes: ["Online"],
      getReferenceNow: () => fixedNow,
    });

    // Past date
    expect(
      schema.safeParse({
        date: "2026-12-27",
        startTime: "11:00",
        endTime: "11:30",
        consultationFee: 1200,
        consultationMode: "Online",
      }).success
    ).toBe(false);

    // Today with already-passed Dhaka time (10:00 < 10:30)
    expect(
      schema.safeParse({
        date: "2026-12-28",
        startTime: "10:00",
        endTime: "10:30",
        consultationFee: 1200,
        consultationMode: "Online",
      }).success
    ).toBe(false);

    // Unsupported mode (In-Person when profile only supports Online)
    expect(
      schema.safeParse({
        date: "2026-12-29",
        startTime: "11:00",
        endTime: "11:30",
        consultationFee: 1200,
        consultationMode: "In-Person",
      }).success
    ).toBe(false);

    // Negative fee
    expect(
      schema.safeParse({
        date: "2026-12-29",
        startTime: "11:00",
        endTime: "11:30",
        consultationFee: -10,
        consultationMode: "Online",
      }).success
    ).toBe(false);

    // Valid future slot
    expect(
      schema.safeParse({
        date: "2026-12-29",
        startTime: "09:15",
        endTime: "10:45",
        consultationFee: 1500,
        consultationMode: "Online",
      }).success
    ).toBe(true);
  });

  it("preserves Asia/Dhaka clock times across UTC ISO serialization & calculates accurate durations", () => {
    const utc = dhakaDateTimeToUtcIso("2026-12-31", "23:45");
    expect(extractDhakaHHmm(utc)).toBe("23:45");

    expect(calculateDurationMinutesFromHHmm("09:30", "11:00")).toBe(90);
    expect(formatDurationLabel(90)).toBe("1 hour 30 minutes");
    expect(formatDurationLabel(60)).toBe("1 hour");
    expect(formatDurationLabel(30)).toBe("30 minutes");
  });

  it("builds accurate month grids and Sunday–Saturday week ranges across year boundaries", () => {
    const decGrid = buildMonthCalendarGrid("2026-12-31");
    expect(decGrid.rangeStart).toBe("2026-11-29");
    expect(decGrid.rangeEnd).toBe("2027-01-02");
    expect(decGrid.cells.length % 7).toBe(0);

    const crossYearWeek = getWeekDateRange("2026-12-31");
    expect(crossYearWeek.dateFrom).toBe("2026-12-27");
    expect(crossYearWeek.dateTo).toBe("2027-01-02");
    expect(crossYearWeek.days).toHaveLength(7);
  });

  it("enforces verification eligibility and blocks editing or deleting booked/held slots", () => {
    expect(
      resolveOperatorScheduleEligibility({
        user: {
          id: "op-1",
          name: "Dr. A",
          email: "a@caresync.health",
          role: "operator",
          profileImage: null,
          accountStatus: "suspended",
        },
        profile: {
          applicationStatus: "approved",
          isVerified: true,
        } as never,
      }).state
    ).toBe("suspended");

    const bookedSlot = makeActiveSlot({ status: "booked" });
    const heldSlot = makeActiveSlot({ status: "held" });
    const availSlot = makeActiveSlot({ status: "available" });

    expect(canEditConsultationSlot(bookedSlot)).toBe(false);
    expect(canDeleteConsultationSlot(bookedSlot)).toBe(false);
    expect(canEditConsultationSlot(heldSlot)).toBe(false);
    expect(canDeleteConsultationSlot(heldSlot)).toBe(false);
    expect(canEditConsultationSlot(availSlot)).toBe(true);
    expect(canDeleteConsultationSlot(availSlot)).toBe(true);
  });
});
