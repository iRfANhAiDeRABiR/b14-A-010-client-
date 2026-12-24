import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import {
  isCancelledAppointment,
  isConfirmedPaidAppointment,
  isPendingUnpaidReservation,
  isReservationTimestampExpired,
} from "@/features/appointments/utils/appointment-status.utils";
import { computeServerClockOffsetMs } from "@/features/appointments/utils/booking.utils";

export interface AppointmentActionEligibility {
  isExpiredPending: boolean;
  canCompletePayment: boolean;
  canCheckPaymentStatus: boolean;
  canCancel: boolean;
  canJoinConsultation: boolean;
  canViewDirections: boolean;
  canViewPrescription: boolean;
  canViewNotes: boolean;
  canLeaveReview: boolean;
  canBookAgain: boolean;
  canDownloadReceipt: boolean;
}

/**
 * Centralized single source of truth for appointment action eligibility
 * across dashboard previews, desktop tables, mobile cards, and detail pages.
 */
export function getAppointmentActions(
  appointment: AppointmentRecord,
  options?: { nowMs?: number }
): AppointmentActionEligibility {
  const nowMs = options?.nowMs ?? Date.now();
  const isPendingUnpaid = isPendingUnpaidReservation(appointment);
  const isConfirmedPaid = isConfirmedPaidAppointment(appointment);
  const isCompleted = appointment.appointmentStatus === "Completed";
  const isCancelled = isCancelledAppointment(appointment);

  const isExpiredPending =
    isPendingUnpaid &&
    isReservationTimestampExpired(
      appointment.reservationExpiresAt,
      computeServerClockOffsetMs(appointment.serverTime, nowMs),
      nowMs
    );

  const isPaymentProcessing = Boolean(appointment.paymentProcessing);

  const canCompletePayment =
    isPendingUnpaid && !isExpiredPending && !isPaymentProcessing;

  const canCheckPaymentStatus =
    isPendingUnpaid && isPaymentProcessing && Boolean(appointment.paymentReference);

  const canCancel =
    isPendingUnpaid &&
    !isExpiredPending &&
    !isPaymentProcessing &&
    appointment.consultationProgress === "Pending" &&
    appointment.canCancel !== false;

  const canJoinConsultation =
    isConfirmedPaid &&
    !isCompleted &&
    appointment.consultationMode === "Online" &&
    Boolean(appointment.canJoin);

  const canViewDirections =
    isConfirmedPaid &&
    !isCompleted &&
    appointment.consultationMode === "In-Person" &&
    Boolean(
      appointment.clinicAddress ||
        appointment.clinicName ||
        appointment.doctor.clinicAddress ||
        appointment.doctor.clinicName ||
        appointment.clinicCoordinates ||
        appointment.doctor.clinicCoordinates
    );

  const canViewPrescription = Boolean(appointment.hasPrescription);
  const canViewNotes = Boolean(appointment.hasConsultationNotes);

  const canLeaveReview =
    isCompleted &&
    !appointment.hasReview &&
    !appointment.review &&
    appointment.canReview !== false;

  const canBookAgain =
    (isCompleted || isCancelled || isExpiredPending) &&
    Boolean(appointment.doctor.id);

  // Paid receipt download activates in Client Step 13
  const canDownloadReceipt = false;

  return {
    isExpiredPending,
    canCompletePayment,
    canCheckPaymentStatus,
    canCancel,
    canJoinConsultation,
    canViewDirections,
    canViewPrescription,
    canViewNotes,
    canLeaveReview,
    canBookAgain,
    canDownloadReceipt,
  };
}
