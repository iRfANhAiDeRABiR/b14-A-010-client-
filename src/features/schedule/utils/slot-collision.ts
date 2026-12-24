import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  dhakaDateTimeToUtcIso,
  extractDhakaHHmm,
  formatHHmmRange12h,
  getSlotDateInDhaka,
  isValidDateString,
  isValidHHmm,
  parseHHmmToMinutes,
} from "@/features/schedule/utils/schedule-date.utils";

export interface SlotOverlapCheckInput {
  date: string;
  startTime: string;
  endTime: string;
  existingSlots: readonly ConsultationSlot[];
  excludeSlotId?: string;
}

export interface SlotOverlapCheckResult {
  hasConflict: boolean;
  conflictingSlot?: ConsultationSlot;
  message?: string;
}

/**
 * Checks half-open time intervals (`existingStart < newEnd && existingEnd > newStart`)
 * across all active consultation slots belonging to the operator (regardless of mode
 * or clinic). Adjacent back-to-back slots (e.g., 10:00–10:30 and 10:30–11:00) are allowed.
 *
 * Cancelled slots are excluded from blocking future scheduling.
 */
export function findSlotOverlapConflict({
  date,
  startTime,
  endTime,
  existingSlots,
  excludeSlotId,
}: SlotOverlapCheckInput): SlotOverlapCheckResult {
  if (!isValidDateString(date) || !isValidHHmm(startTime) || !isValidHHmm(endTime)) {
    return { hasConflict: false };
  }

  const startMins = parseHHmmToMinutes(startTime);
  const endMins = parseHHmmToMinutes(endTime);
  if (startMins === null || endMins === null || endMins <= startMins) {
    return { hasConflict: false };
  }

  const candidateStartMs = new Date(dhakaDateTimeToUtcIso(date, startTime)).getTime();
  const candidateEndMs = new Date(dhakaDateTimeToUtcIso(date, endTime)).getTime();

  for (const existing of existingSlots) {
    if (excludeSlotId && existing.id === excludeSlotId) {
      continue;
    }

    if (existing.status === "cancelled") {
      continue;
    }

    const existingDate = getSlotDateInDhaka(existing.startAt);
    if (existingDate && existingDate !== date) {
      continue;
    }

    const existingStartMs = new Date(existing.startAt).getTime();
    const existingEndMs = new Date(existing.endAt).getTime();

    if (!Number.isFinite(existingStartMs) || !Number.isFinite(existingEndMs)) {
      continue;
    }

    // Half-open interval overlap check: allows exact back-to-back adjacency
    if (existingStartMs < candidateEndMs && existingEndMs > candidateStartMs) {
      const start12 = extractDhakaHHmm(existing.startAt);
      const end12 = extractDhakaHHmm(existing.endAt);
      return {
        hasConflict: true,
        conflictingSlot: existing,
        message: `This time overlaps your existing consultation from ${formatHHmmRange12h(start12, end12)} (${existing.consultationMode}).`,
      };
    }
  }

  return { hasConflict: false };
}
