import type { AuthUser } from "@/features/auth/types/auth.types";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";
import { resolveOperatorScheduleEligibility } from "@/features/schedule/utils/slot-validation";

export interface ResolvedConsultationPermissions {
  isOperatorEligible: boolean;
  canUpdateAttendance: boolean;
  attendanceBlockReason?: string;
  canStartConsultation: boolean;
  startBlockReason?: string;
  canCompleteConsultation: boolean;
  completeBlockReason?: string;
  canEditPrescription: boolean;
  canEditNotes: boolean;
  canAccessMeeting: boolean;
  meetingBlockReason?: string;
}

/**
 * Authoritative client-side workflow & eligibility evaluator combining
 * account eligibility, independent appointment/payment/progress/attendance states,
 * and backend permission flags without inventing status skips.
 */
export function resolveConsultationPermissions(params: {
  detail: OperatorConsultationDetail | null;
  user: AuthUser | null;
  profile: OperatorProfileRecord | null;
}): ResolvedConsultationPermissions {
  const { detail, user, profile } = params;
  const eligibility = resolveOperatorScheduleEligibility({ user, profile });

  if (!detail || !eligibility.canManageSlots) {
    const reason =
      eligibility.state === "suspended"
        ? "Account access is currently restricted."
        : "Doctor verification must be approved before managing consultations.";

    return {
      isOperatorEligible: false,
      canUpdateAttendance: false,
      attendanceBlockReason: reason,
      canStartConsultation: false,
      startBlockReason: reason,
      canCompleteConsultation: false,
      completeBlockReason: reason,
      canEditPrescription: false,
      canEditNotes: false,
      canAccessMeeting: false,
      meetingBlockReason: reason,
    };
  }

  const perms = detail.permissions ?? {};
  const isCancelled = detail.appointmentStatus === "Cancelled";
  const isCompleted =
    detail.appointmentStatus === "Completed" ||
    detail.consultationProgress === "Completed";
  const isConfirmed = detail.appointmentStatus === "Confirmed";
  const isPaid = detail.paymentStatus === "Paid";
  const isPendingProgress = detail.consultationProgress === "Pending";
  const isInProgress = detail.consultationProgress === "In-Progress";

  // Attendance rules: allowed for Confirmed appointments unless backend locks it;
  // historical/Completed only when backend explicitly allows correction.
  let canUpdateAttendance = false;
  let attendanceBlockReason: string | undefined;

  if (isCancelled) {
    attendanceBlockReason =
      "Attendance cannot be modified for a cancelled appointment.";
  } else if (isCompleted) {
    if (perms.canCorrectAttendance === true) {
      canUpdateAttendance = true;
    } else {
      attendanceBlockReason =
        "Attendance is locked after consultation completion.";
    }
  } else if (!isConfirmed) {
    attendanceBlockReason =
      "Attendance opens once appointment confirmation and payment succeed.";
  } else if (perms.canMarkAttendance === false) {
    attendanceBlockReason =
      "Attendance cannot be modified for this appointment.";
  } else {
    canUpdateAttendance = true;
  }

  // Start consultation rules: Confirmed + Paid + Pending progress + not Absent
  let canStartConsultation = false;
  let startBlockReason: string | undefined;

  if (isCancelled) {
    startBlockReason = "Cancelled appointments cannot be started.";
  } else if (isCompleted) {
    startBlockReason = "This consultation has already been completed.";
  } else if (isInProgress) {
    startBlockReason = "This consultation is already in progress.";
  } else if (!isConfirmed) {
    startBlockReason =
      "Only confirmed appointments can begin consultation.";
  } else if (!isPaid) {
    startBlockReason =
      "Consultation can begin after payment verification is Paid.";
  } else if (detail.attendance === "Absent") {
    startBlockReason =
      "Patient is marked Absent. Update attendance before starting.";
  } else if (
    perms.requireAttendancePresent &&
    detail.attendance !== "Present"
  ) {
    startBlockReason =
      "Mark patient attendance as Present before starting this consultation.";
  } else if (perms.canStartConsultation === false) {
    startBlockReason =
      "This appointment is not currently eligible to start.";
  } else if (isPendingProgress) {
    canStartConsultation = true;
  }

  // Complete consultation rules: strictly In-Progress -> Completed (no skipping Pending -> Completed)
  let canCompleteConsultation = false;
  let completeBlockReason: string | undefined;

  if (!isInProgress) {
    completeBlockReason = isCompleted
      ? "This consultation is already completed."
      : "Start the consultation before marking it completed.";
  } else if (perms.canCompleteConsultation === false) {
    completeBlockReason =
      "Completion is currently restricted for this consultation.";
  } else {
    canCompleteConsultation = true;
  }

  // Clinical editing (prescription / notes): confirmed/in-progress or completed revision if allowed
  const canWritePrescription =
    !isCancelled &&
    isPaid &&
    (isInProgress ||
      (isCompleted && perms.canWritePrescription === true) ||
      perms.canWritePrescription === true) &&
    perms.canWritePrescription !== false;

  const canEditNotes =
    !isCancelled &&
    isPaid &&
    (isInProgress ||
      (isCompleted && perms.canEditNotes === true) ||
      perms.canEditNotes === true) &&
    perms.canEditNotes !== false;

  // Online meeting access rules
  let canAccessMeeting = false;
  let meetingBlockReason: string | undefined;
  if (detail.consultationMode !== "Online") {
    meetingBlockReason = "This is an In-Person clinic consultation.";
  } else if (isCancelled) {
    meetingBlockReason = "Online meeting access is disabled for cancelled bookings.";
  } else if (isCompleted) {
    meetingBlockReason = "This online consultation has already finished.";
  } else if (!isConfirmed || !isPaid) {
    meetingBlockReason =
      "Online consultation room unlocks once payment and confirmation complete.";
  } else if (perms.canAccessMeeting === false) {
    meetingBlockReason =
      "Meeting room is currently unavailable for this booking.";
  } else {
    canAccessMeeting = true;
  }

  return {
    isOperatorEligible: true,
    canUpdateAttendance,
    attendanceBlockReason,
    canStartConsultation,
    startBlockReason,
    canCompleteConsultation,
    completeBlockReason,
    canEditPrescription: canWritePrescription,
    canEditNotes,
    canAccessMeeting,
    meetingBlockReason,
  };
}

export function isSafeHttpsMeetingUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || !rawUrl.trim()) {
    return false;
  }

  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function formatElapsedConsultationTime(
  startedAt: string | null | undefined,
  nowMs: number
): string | null {
  if (!startedAt) {
    return null;
  }
  const startedMs = new Date(startedAt).getTime();
  if (!Number.isFinite(startedMs)) {
    return null;
  }
  const diffSeconds = Math.max(0, Math.floor((nowMs - startedMs) / 1000));
  const hours = Math.floor(diffSeconds / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, "0");
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}
