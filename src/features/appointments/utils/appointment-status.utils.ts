import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";

/**
 * Pure domain helpers that strictly keep AppointmentStatus, PaymentStatus,
 * and ConsultationProgress independent without merging them into one field.
 */

export function isConfirmedPaidAppointment(
  appointment: Pick<
    AppointmentRecord,
    "appointmentStatus" | "paymentStatus"
  >
): boolean {
  return (
    appointment.paymentStatus === "Paid" &&
    (appointment.appointmentStatus === "Confirmed" ||
      appointment.appointmentStatus === "Completed")
  );
}

export function isCancelledAppointment(
  appointment: Pick<AppointmentRecord, "appointmentStatus">
): boolean {
  return appointment.appointmentStatus === "Cancelled";
}

export function isPendingUnpaidReservation(
  appointment: Pick<
    AppointmentRecord,
    "appointmentStatus" | "paymentStatus"
  >
): boolean {
  return (
    appointment.appointmentStatus === "Pending" &&
    appointment.paymentStatus === "Unpaid"
  );
}

export function isReservationTimestampExpired(
  reservationExpiresAt: string | null | undefined,
  clockOffsetMs = 0,
  nowMs: number = Date.now()
): boolean {
  if (!reservationExpiresAt) {
    return false;
  }
  const expiresMs = new Date(reservationExpiresAt).getTime();
  if (!Number.isFinite(expiresMs)) {
    return false;
  }
  return nowMs + clockOffsetMs >= expiresMs;
}

export function canCancelPendingReservation(
  appointment: Pick<
    AppointmentRecord,
    "appointmentStatus" | "paymentStatus" | "consultationProgress"
  >,
  isExpired: boolean
): boolean {
  return (
    appointment.appointmentStatus === "Pending" &&
    appointment.paymentStatus === "Unpaid" &&
    appointment.consultationProgress === "Pending" &&
    !isExpired
  );
}

export function canInitiatePaymentForReservation(
  appointment: Pick<
    AppointmentRecord,
    "appointmentStatus" | "paymentStatus"
  >,
  isExpired: boolean
): boolean {
  return (
    appointment.appointmentStatus === "Pending" &&
    appointment.paymentStatus === "Unpaid" &&
    !isExpired
  );
}

export function getAppointmentOutcomeHeading(
  appointment: Pick<
    AppointmentRecord,
    "appointmentStatus" | "paymentStatus" | "consultationProgress"
  >,
  isExpired: boolean
): { title: string; subtitle: string } {
  if (appointment.appointmentStatus === "Completed") {
    return {
      title: "Consultation Completed",
      subtitle: "This consultation has been completed and recorded.",
    };
  }

  if (isConfirmedPaidAppointment(appointment)) {
    return {
      title: "Appointment Confirmed",
      subtitle:
        appointment.consultationProgress === "In-Progress"
          ? "Your consultation is currently in progress."
          : "Your payment has been verified and your consultation slot is confirmed.",
    };
  }

  if (appointment.appointmentStatus === "Cancelled") {
    return {
      title: "Reservation Cancelled",
      subtitle:
        "This pending reservation has been cancelled and the slot was released.",
    };
  }

  if (isExpired) {
    return {
      title: "Reservation Expired",
      subtitle:
        "The temporary hold on this consultation time has ended before payment was completed.",
    };
  }

  return {
    title: "Appointment Reserved",
    subtitle:
      "Your consultation time is temporarily held. Complete payment before the timer expires to confirm your booking.",
  };
}
