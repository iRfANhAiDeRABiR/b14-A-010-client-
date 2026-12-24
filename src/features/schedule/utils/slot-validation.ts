import type { AuthUser } from "@/features/auth/types/auth.types";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";
import type {
  ConsultationSlot,
  OperatorScheduleEligibility,
} from "@/features/schedule/types/slot.types";
import { isSlotInPastByStartAt } from "@/features/schedule/utils/schedule-date.utils";

/**
 * Resolves whether an authenticated operator can manage consultation slots.
 * Never infers full approval from frontend verification badges alone — respects
 * suspended status, application workflow states, and backend `canManageSlots`.
 */
export function resolveOperatorScheduleEligibility(params: {
  user: AuthUser | null;
  profile: OperatorProfileRecord | null;
}): OperatorScheduleEligibility {
  const { user, profile } = params;

  if (user?.accountStatus === "suspended") {
    return {
      canManageSlots: false,
      state: "suspended",
    };
  }

  if (!profile || profile.applicationStatus === "not_submitted") {
    return {
      canManageSlots: false,
      state: "not_submitted",
    };
  }

  if (profile.applicationStatus === "rejected") {
    return {
      canManageSlots: false,
      state: "rejected",
      rejectionReason: profile.rejectionReason,
    };
  }

  if (profile.applicationStatus === "pending") {
    return {
      canManageSlots: false,
      state: "pending",
    };
  }

  if (profile.applicationStatus === "approved") {
    if (profile.canManageSlots === false) {
      return {
        canManageSlots: false,
        state: "restricted",
      };
    }

    return {
      canManageSlots: true,
      state: "eligible",
    };
  }

  return {
    canManageSlots: false,
    state: "restricted",
  };
}

export function canEditConsultationSlot(
  slot: Pick<ConsultationSlot, "status" | "startAt" | "canEdit">,
  referenceDate: Date = new Date()
): boolean {
  if (slot.canEdit === false) {
    return false;
  }
  if (slot.status !== "available") {
    return false;
  }
  return !isSlotInPastByStartAt(slot.startAt, referenceDate);
}

export function canDeleteConsultationSlot(
  slot: Pick<ConsultationSlot, "status" | "startAt" | "canDelete">,
  referenceDate: Date = new Date()
): boolean {
  if (slot.canDelete === false) {
    return false;
  }
  if (slot.status !== "available") {
    return false;
  }
  return !isSlotInPastByStartAt(slot.startAt, referenceDate);
}
