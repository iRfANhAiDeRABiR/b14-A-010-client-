import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import {
  isCancelledAppointment,
  isConfirmedPaidAppointment,
  isPendingUnpaidReservation,
  isReservationTimestampExpired,
} from "@/features/appointments/utils/appointment-status.utils";
import { computeServerClockOffsetMs } from "@/features/appointments/utils/booking.utils";
import type {
  CheckoutEligibilityResult,
  PaymentResultRouteKind,
  PaymentStatusRecord,
  ResolvedPaymentResultView,
} from "@/features/payments/types/payment.types";
import { isApiClientError } from "@/lib/api";

export function generatePaymentIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `pay-${crypto.randomUUID()}`;
  }
  const randomPart = Math.random().toString(36).slice(2, 12);
  return `pay-${Date.now().toString(36)}-${randomPart}`;
}

export function evaluateCheckoutEligibility(
  appointment: AppointmentRecord | null | undefined,
  options?: {
    timerExpired?: boolean;
    hasProcessingTransaction?: boolean;
  }
): CheckoutEligibilityResult {
  if (!appointment) {
    return {
      status: "ineligible",
      canPay: false,
      reason: "Appointment details could not be loaded.",
    };
  }

  if (
    appointment.paymentStatus === "Paid" ||
    isConfirmedPaidAppointment(appointment)
  ) {
    return {
      status: "already_paid",
      canPay: false,
      reason: "This appointment has already been paid.",
    };
  }

  if (isCancelledAppointment(appointment)) {
    return {
      status: "cancelled",
      canPay: false,
      reason: "This appointment has been cancelled.",
    };
  }

  if (options?.hasProcessingTransaction) {
    return {
      status: "payment_processing",
      canPay: false,
      reason:
        "A payment attempt for this appointment is currently being verified.",
    };
  }

  const timestampExpired = isReservationTimestampExpired(
    appointment.reservationExpiresAt,
    computeServerClockOffsetMs(appointment.serverTime)
  );

  if (options?.timerExpired || timestampExpired) {
    return {
      status: "expired",
      canPay: false,
      reason: "Your reservation has expired.",
    };
  }

  if (
    !isPendingUnpaidReservation(appointment) ||
    typeof appointment.consultationFee !== "number" ||
    appointment.consultationFee < 0
  ) {
    return {
      status: "ineligible",
      canPay: false,
      reason: "This appointment is not currently eligible for payment.",
    };
  }

  return {
    status: "valid",
    canPay: true,
  };
}

export function isPaymentVerificationInProgress(
  record: Pick<PaymentStatusRecord, "paymentStatus" | "gatewayStatus"> | null | undefined
): boolean {
  if (!record) {
    return false;
  }
  if (record.paymentStatus === "Paid") {
    return false;
  }
  return (
    record.gatewayStatus === "PENDING" || record.gatewayStatus === "PROCESSING"
  );
}

/**
 * Authoritatively resolves which payment outcome UI to display based ONLY
 * on verified backend data — NEVER trusting the browser route pathname alone.
 */
export function resolvePaymentResultView(
  record: PaymentStatusRecord,
  routeHint: PaymentResultRouteKind
): ResolvedPaymentResultView {
  // Scenario A & D: Backend verified Paid + Confirmed/Completed (even if user landed on /fail or /cancel)
  if (
    record.paymentStatus === "Paid" &&
    (record.appointmentStatus === "Confirmed" ||
      record.appointmentStatus === "Completed")
  ) {
    return "verified_paid_confirmed";
  }

  // Scenario 11: Payment verified as Paid, but appointment was NOT confirmed (e.g. paid after hold expired)
  if (
    record.paymentStatus === "Paid" ||
    record.gatewayStatus === "REQUIRES_RECONCILIATION"
  ) {
    return "paid_requires_reconciliation";
  }

  // Scenario B & 09: Backend still validating via IPN / Validation API
  if (
    record.gatewayStatus === "PENDING" ||
    record.gatewayStatus === "PROCESSING"
  ) {
    return "verifying";
  }

  // Explicit expired state
  if (record.gatewayStatus === "EXPIRED") {
    return "expired";
  }

  // Explicit failed state (even if user opened /success)
  if (record.gatewayStatus === "FAILED") {
    return "failed";
  }

  // Explicit cancelled state — distinguish active hold vs expired hold
  if (record.gatewayStatus === "CANCELLED") {
    const expired =
      record.appointmentStatus === "Pending" &&
      isReservationTimestampExpired(
        record.reservationExpiresAt,
        computeServerClockOffsetMs(record.serverTime)
      );
    return expired ? "expired" : "cancelled";
  }

  // Fallback uses hint ONLY when backend status is Unpaid without explicit gateway failure
  if (routeHint === "cancel") {
    return "cancelled";
  }

  return "failed";
}

export function canRetryFromPaymentRecord(
  record: PaymentStatusRecord | null | undefined
): boolean {
  if (!record) {
    return false;
  }
  if (record.paymentStatus === "Paid") {
    return false;
  }
  if (record.appointmentStatus !== "Pending") {
    return false;
  }
  if (!record.canRetry) {
    return false;
  }
  const expired = isReservationTimestampExpired(
    record.reservationExpiresAt,
    computeServerClockOffsetMs(record.serverTime)
  );
  return !expired;
}

export function mapPaymentErrorMessage(error: unknown): string {
  if (!isApiClientError(error)) {
    return "Unable to complete payment setup right now. Please try again.";
  }

  const code = error.code?.toUpperCase();

  if (code === "ALREADY_PAID") {
    return "This appointment has already been paid.";
  }

  if (code === "PAYMENT_IN_PROGRESS" || code === "PAYMENT_PROCESSING") {
    return "A payment verification is already in progress for this appointment. Please check its status before trying again.";
  }

  if (code === "RESERVATION_EXPIRED" || error.status === 410) {
    return "Your appointment reservation has expired. Please choose another available time slot.";
  }

  if (code === "INVALID_GATEWAY_URL") {
    return "Unable to verify the payment gateway destination. Please try again or contact support.";
  }

  if (error.isNetworkError || error.status === 0 || error.status === 408) {
    return "The payment request timed out before confirmation was received. Check your appointment status or retry safely.";
  }

  if (error.status === 401) {
    return "Your session has expired. Please sign in again to continue payment.";
  }

  if (error.status === 403) {
    return "You do not have permission to access payment details for this appointment.";
  }

  if (error.status === 404) {
    return "We couldn't find the requested appointment or payment transaction.";
  }

  if (error.status === 409) {
    return (
      error.message ||
      "This appointment can no longer start a new payment session. Refreshing the latest status."
    );
  }

  if (error.status === 429) {
    return "Too many payment attempts were sent. Please wait a moment before trying again.";
  }

  if (error.status === 502 || error.status === 503 || error.status === 504) {
    return "The SSLCommerz payment gateway is temporarily unavailable. Please try again in a moment.";
  }

  if (error.status >= 500) {
    return "CareSync payment service encountered a temporary error. Please try again shortly.";
  }

  return (
    error.message ||
    "Unable to initialize payment. Please verify your appointment status."
  );
}
