import { SITE_CONFIG } from "@/constants/site";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import { formatCurrency, formatDate } from "@/utils";

export interface FormattedDoctorFee {
  label: string;
  isAvailable: boolean;
}

export interface FormattedDoctorAvailability {
  label: string;
  tone: "available" | "muted" | "neutral";
  hasOpenSlots: boolean;
}

export function formatDoctorExperience(years: number | null | undefined): string {
  if (typeof years !== "number" || !Number.isFinite(years) || years <= 0) {
    return "Practicing specialist";
  }

  return years === 1
    ? "1 year of experience"
    : `${years} years of experience`;
}

export function formatDoctorFee(
  consultationFee: number | null | undefined,
  feeVariesBySlot?: boolean
): FormattedDoctorFee {
  if (
    typeof consultationFee !== "number" ||
    !Number.isFinite(consultationFee) ||
    consultationFee < 0
  ) {
    return {
      label: "Fee unavailable",
      isAvailable: false,
    };
  }

  const formatted = formatCurrency(consultationFee);
  return {
    label: feeVariesBySlot ? `From ${formatted}` : formatted,
    isAvailable: true,
  };
}

function getDhakaCalendarKey(date: Date): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: SITE_CONFIG.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatDoctorAvailability(
  doctor: Pick<
    PublicDoctor,
    "nextAvailableSlot" | "availableSlotCount" | "hasAvailableSlots"
  >,
  referenceDate: Date = new Date()
): FormattedDoctorAvailability {
  if (doctor.hasAvailableSlots === false || doctor.availableSlotCount === 0) {
    return {
      label: "No current appointments",
      tone: "muted",
      hasOpenSlots: false,
    };
  }

  if (doctor.nextAvailableSlot) {
    const slotDate = new Date(doctor.nextAvailableSlot);
    if (!Number.isNaN(slotDate.getTime())) {
      const todayKey = getDhakaCalendarKey(referenceDate);
      const tomorrowDate = new Date(referenceDate.getTime() + 24 * 60 * 60 * 1000);
      const tomorrowKey = getDhakaCalendarKey(tomorrowDate);
      const slotKey = getDhakaCalendarKey(slotDate);

      if (slotKey === todayKey) {
        return {
          label: "Available today",
          tone: "available",
          hasOpenSlots: true,
        };
      }

      if (slotKey === tomorrowKey) {
        return {
          label: "Available tomorrow",
          tone: "available",
          hasOpenSlots: true,
        };
      }

      const formattedDate = formatDate(slotDate, {
        month: "short",
        day: "numeric",
        year: undefined,
      });

      return {
        label: `Next: ${formattedDate}`,
        tone: "available",
        hasOpenSlots: true,
      };
    }
  }

  if (
    typeof doctor.availableSlotCount === "number" &&
    Number.isFinite(doctor.availableSlotCount) &&
    doctor.availableSlotCount > 0
  ) {
    const slotWord = doctor.availableSlotCount === 1 ? "slot" : "slots";
    return {
      label: `${doctor.availableSlotCount} ${slotWord} available`,
      tone: "available",
      hasOpenSlots: true,
    };
  }

  return {
    label: "Check availability",
    tone: "neutral",
    hasOpenSlots: true,
  };
}
