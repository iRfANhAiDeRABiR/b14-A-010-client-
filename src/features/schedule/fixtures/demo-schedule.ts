import {
  DEFAULT_SCHEDULE_LIST_LIMIT,
  DEFAULT_SCHEDULE_PAGE,
} from "@/constants/schedule";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";
import type { SlotListQueryParams } from "@/features/schedule/services/slot.service";
import type {
  ConsultationSlot,
  CreateSlotPayload,
  ScheduleSummary,
  SlotListResponse,
  SlotStatus,
  UpdateSlotPayload,
} from "@/features/schedule/types/slot.types";
import {
  addDaysToDateString,
  dhakaDateTimeToUtcIso,
  getDhakaTodayDateString,
  getSlotDateInDhaka,
  isPastDhakaDateTime,
  isSlotInPastByStartAt,
} from "@/features/schedule/utils/schedule-date.utils";
import { findSlotOverlapConflict } from "@/features/schedule/utils/slot-collision";
import { ApiClientError } from "@/lib/api";

/**
 * Isolated development-only in-memory operator schedule preview store.
 * Active ONLY when `isDevelopmentDemoModeEnabled()` returns true.
 * Never persists private schedules to localStorage and never runs in production/tests.
 */

const DEMO_DOCTOR_ID = "preview-doc-cardiology-1";
const DEMO_DOCTOR_NAME = "Dr. Ayesha Rahman";
const DEMO_CLINIC_ID = "preview-clinic-1";
const DEMO_CLINIC_NAME = "Square Hospitals Ltd.";

const demoSlotsMap = new Map<string, ConsultationSlot>();
let demoSlotsSeeded = false;
let nextDemoSlotCounter = 200;

export function getDemoOperatorProfile(): OperatorProfileRecord {
  return {
    id: DEMO_DOCTOR_ID,
    applicationStatus: "approved",
    isVerified: true,
    canManageSlots: true,
    rejectionReason: null,
    submittedAt: "2026-12-01T08:00:00Z",
    reviewedAt: "2026-12-02T10:00:00Z",
    professionalTitle: "Senior Consultant Cardiologist",
    departmentId: "cardiology",
    departmentName: "Cardiology",
    specialization: "Interventional Cardiology & Preventive Care",
    experience: 12,
    registrationNumber: "BMDC-SYNTHETIC-DEMO",
    biography:
      "Senior cardiologist preview profile used in CareSync local development preview mode.",
    medicalConditions: ["Hypertension", "Arrhythmia", "Chest Pain"],
    qualifications: [
      {
        degree: "MBBS",
        institution: "Dhaka Medical College",
        year: 2012,
      },
      {
        degree: "FCPS (Cardiology)",
        institution: "BCPS Bangladesh",
        year: 2018,
      },
    ],
    clinicId: DEMO_CLINIC_ID,
    clinicName: DEMO_CLINIC_NAME,
    clinicAddress: "18/F Panthapath, Dhaka",
    city: "Dhaka",
    consultationFee: 1500,
    consultationModes: ["In-Person", "Online"],
    documents: [],
  };
}

function ensureDemoScheduleSeeded(): void {
  if (demoSlotsSeeded) {
    return;
  }
  demoSlotsSeeded = true;

  const today = getDhakaTodayDateString();
  const templates: Array<{
    start: string;
    end: string;
    mode: "Online" | "In-Person";
    fee: number;
    status: SlotStatus;
  }> = [
    { start: "09:15", end: "09:45", mode: "Online", fee: 1200, status: "booked" },
    { start: "10:00", end: "10:30", mode: "In-Person", fee: 1500, status: "available" },
    { start: "10:45", end: "11:15", mode: "In-Person", fee: 1500, status: "held" },
    { start: "14:00", end: "14:30", mode: "Online", fee: 1300, status: "available" },
    { start: "16:10", end: "16:55", mode: "In-Person", fee: 1600, status: "available" },
    { start: "19:00", end: "19:30", mode: "Online", fee: 1200, status: "cancelled" },
  ];

  // Seed historical yesterday + next 14 days + future week slots (~54 records across calendar months)
  const dayOffsets = [-2, -1, 0, 1, 2, 3, 4, 6, 8, 12, 16, 22];

  dayOffsets.forEach((offset, dayIndex) => {
    const dateStr = addDaysToDateString(today, offset);
    const sliceCount = offset === 0 ? 5 : offset > 0 ? 4 : 3;

    for (let i = 0; i < sliceCount; i += 1) {
      const tpl = templates[(dayIndex + i) % templates.length];
      const status: SlotStatus =
        offset < 0 && tpl.status === "available"
          ? "booked"
          : offset === 0 && tpl.start < "14:00"
            ? "booked"
            : tpl.status;

      const id = `preview-op-slot-${offset >= 0 ? `p${offset}` : `m${Math.abs(offset)}`}-${i + 1}`;
      const startAt = dhakaDateTimeToUtcIso(dateStr, tpl.start);
      const endAt = dhakaDateTimeToUtcIso(dateStr, tpl.end);

      demoSlotsMap.set(id, {
        id,
        doctorId: DEMO_DOCTOR_ID,
        doctorName: DEMO_DOCTOR_NAME,
        clinicId: tpl.mode === "In-Person" ? DEMO_CLINIC_ID : null,
        clinicName: tpl.mode === "In-Person" ? DEMO_CLINIC_NAME : null,
        startAt,
        endAt,
        consultationFee: tpl.fee,
        consultationMode: tpl.mode,
        status,
        canEdit: status === "available" && offset >= 0,
        canDelete: status === "available" && offset >= 0,
        appointmentId: status === "booked" ? `preview-apt-${id}` : null,
        holdExpiresAt:
          status === "held"
            ? new Date(Date.now() + 8 * 60 * 1000).toISOString()
            : null,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
        isDemoPreview: true,
      });
    }
  });
}

export function queryDemoOperatorSlots(
  filters: SlotListQueryParams
): SlotListResponse {
  ensureDemoScheduleSeeded();
  let items = Array.from(demoSlotsMap.values());

  if (filters.date) {
    items = items.filter((s) => getSlotDateInDhaka(s.startAt) === filters.date);
  }
  if (filters.dateFrom || filters.dateTo) {
    items = items.filter((s) => {
      const slotDate = getSlotDateInDhaka(s.startAt);
      if (!slotDate) {
        return false;
      }
      if (filters.dateFrom && slotDate < filters.dateFrom) {
        return false;
      }
      if (filters.dateTo && slotDate > filters.dateTo) {
        return false;
      }
      return true;
    });
  }
  if (filters.consultationMode) {
    items = items.filter(
      (s) => s.consultationMode === filters.consultationMode
    );
  }
  if (filters.status) {
    items = items.filter((s) => s.status === filters.status);
  }

  items.sort((a, b) => {
    const startA = Date.parse(a.startAt);
    const startB = Date.parse(b.startAt);

    switch (filters.sort) {
      case "latest":
        return startB - startA || a.id.localeCompare(b.id);
      case "fee_asc":
        return a.consultationFee - b.consultationFee || startA - startB;
      case "fee_desc":
        return b.consultationFee - a.consultationFee || startA - startB;
      case "earliest":
      default:
        return startA - startB || a.id.localeCompare(b.id);
    }
  });

  const limit = filters.limit ?? DEFAULT_SCHEDULE_LIST_LIMIT;
  const page = filters.page ?? DEFAULT_SCHEDULE_PAGE;
  const total = items.length;
  const totalPages = Math.max(0, Math.ceil(total / limit));
  const safePage = totalPages > 0 ? Math.min(page, totalPages) : 1;
  const skip = (safePage - 1) * limit;

  return {
    success: true,
    message: "Development preview operator schedule loaded",
    data: items.slice(skip, skip + limit),
    meta: {
      page: safePage,
      limit,
      total,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPrevPage: safePage > 1,
    },
  };
}

export function getDemoScheduleStats(params?: {
  dateFrom?: string;
  dateTo?: string;
}): ScheduleSummary {
  ensureDemoScheduleSeeded();
  const today = getDhakaTodayDateString();
  const now = new Date();
  const all = Array.from(demoSlotsMap.values());

  const periodSlots = all.filter((slot) => {
    const date = getSlotDateInDhaka(slot.startAt);
    if (!date) {
      return false;
    }
    if (params?.dateFrom && date < params.dateFrom) {
      return false;
    }
    if (params?.dateTo && date > params.dateTo) {
      return false;
    }
    return true;
  });

  const todaySlots = all.filter(
    (slot) =>
      getSlotDateInDhaka(slot.startAt) === today && slot.status !== "cancelled"
  ).length;

  const availableSlots = periodSlots.filter(
    (slot) => slot.status === "available" && !isSlotInPastByStartAt(slot.startAt, now)
  ).length;

  const bookedSlots = periodSlots.filter(
    (slot) => slot.status === "booked"
  ).length;

  const heldSlots = periodSlots.filter((slot) => slot.status === "held").length;

  const upcomingConsultations = all.filter(
    (slot) => slot.status === "booked" && !isSlotInPastByStartAt(slot.startAt, now)
  ).length;

  return {
    todaySlots,
    availableSlots,
    bookedSlots,
    upcomingConsultations,
    heldSlots,
    reportingPeriodLabel:
      params?.dateFrom && params?.dateTo
        ? `${params.dateFrom} to ${params.dateTo}`
        : "Current view",
  };
}

export function getDemoOperatorSlotById(slotId: string): ConsultationSlot {
  ensureDemoScheduleSeeded();
  const found = demoSlotsMap.get(slotId);
  if (!found) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Consultation slot could not be found.",
    });
  }
  return found;
}

export function createDemoOperatorSlot(
  payload: CreateSlotPayload
): ConsultationSlot {
  ensureDemoScheduleSeeded();

  if (isPastDhakaDateTime(payload.date, payload.startTime)) {
    throw new ApiClientError({
      status: 400,
      code: "PAST_SLOT_TIME",
      message: "Cannot create a consultation slot in the past.",
    });
  }

  const conflict = findSlotOverlapConflict({
    date: payload.date,
    startTime: payload.startTime,
    endTime: payload.endTime,
    existingSlots: Array.from(demoSlotsMap.values()),
  });

  if (conflict.hasConflict) {
    throw new ApiClientError({
      status: 409,
      code: "SLOT_OVERLAP",
      message:
        conflict.message ??
        "This consultation time overlaps another active slot.",
    });
  }

  nextDemoSlotCounter += 1;
  const id = `preview-op-slot-${nextDemoSlotCounter}`;
  const created: ConsultationSlot = {
    id,
    doctorId: DEMO_DOCTOR_ID,
    doctorName: DEMO_DOCTOR_NAME,
    clinicId: payload.consultationMode === "In-Person" ? DEMO_CLINIC_ID : null,
    clinicName: payload.consultationMode === "In-Person" ? DEMO_CLINIC_NAME : null,
    startAt: dhakaDateTimeToUtcIso(payload.date, payload.startTime),
    endAt: dhakaDateTimeToUtcIso(payload.date, payload.endTime),
    consultationFee: payload.consultationFee,
    consultationMode: payload.consultationMode,
    status: "available",
    canEdit: true,
    canDelete: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDemoPreview: true,
  };

  demoSlotsMap.set(id, created);
  return created;
}

export function updateDemoOperatorSlot(
  slotId: string,
  payload: UpdateSlotPayload
): ConsultationSlot {
  ensureDemoScheduleSeeded();
  const existing = demoSlotsMap.get(slotId);
  if (!existing) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Consultation slot could not be found.",
    });
  }

  if (existing.status === "booked" || existing.status === "held") {
    throw new ApiClientError({
      status: 409,
      code: "SLOT_NO_LONGER_EDITABLE",
      message:
        existing.status === "booked"
          ? "Booked consultations cannot be edited."
          : "This consultation slot is currently on temporary hold by a patient.",
    });
  }

  const conflict = findSlotOverlapConflict({
    date: payload.date,
    startTime: payload.startTime,
    endTime: payload.endTime,
    existingSlots: Array.from(demoSlotsMap.values()),
    excludeSlotId: slotId,
  });

  if (conflict.hasConflict) {
    throw new ApiClientError({
      status: 409,
      code: "SLOT_OVERLAP",
      message:
        conflict.message ??
        "This consultation time overlaps another active slot.",
    });
  }

  const updated: ConsultationSlot = {
    ...existing,
    clinicId: payload.consultationMode === "In-Person" ? DEMO_CLINIC_ID : null,
    clinicName: payload.consultationMode === "In-Person" ? DEMO_CLINIC_NAME : null,
    startAt: dhakaDateTimeToUtcIso(payload.date, payload.startTime),
    endAt: dhakaDateTimeToUtcIso(payload.date, payload.endTime),
    consultationFee: payload.consultationFee,
    consultationMode: payload.consultationMode,
    updatedAt: new Date().toISOString(),
  };

  demoSlotsMap.set(slotId, updated);
  return updated;
}

export function deleteDemoOperatorSlot(slotId: string): void {
  ensureDemoScheduleSeeded();
  const existing = demoSlotsMap.get(slotId);
  if (!existing) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Consultation slot could not be found.",
    });
  }

  if (existing.status === "booked" || existing.status === "held") {
    throw new ApiClientError({
      status: 409,
      code: "SLOT_ALREADY_BOOKED",
      message:
        "This consultation slot has an active reservation or confirmed booking and cannot be deleted.",
    });
  }

  demoSlotsMap.delete(slotId);
}
