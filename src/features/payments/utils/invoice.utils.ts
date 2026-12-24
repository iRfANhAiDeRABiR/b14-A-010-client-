import { isReservationTimestampExpired } from "@/features/appointments/utils/appointment-status.utils";
import { computeServerClockOffsetMs } from "@/features/appointments/utils/booking.utils";
import type { PaymentListItem } from "@/features/payments/types/payment.types";
import { ApiClientError } from "@/lib/api";
import { sanitizeDownloadFilename } from "@/lib/download.utils";

export interface PaymentTransactionActions {
  isPaid: boolean;
  isProcessing: boolean;
  isExpired: boolean;
  isCancelledAppointment: boolean;
  isSupersededAttempt: boolean;
  requiresReconciliation: boolean;
  receiptPreparing: boolean;
  canViewDetails: boolean;
  canViewInvoice: boolean;
  canDownloadReceipt: boolean;
  canPrintInvoice: boolean;
  canCompletePayment: boolean;
  canRetryPayment: boolean;
  canResumePayment: boolean;
  canCheckPaymentStatus: boolean;
  canBookAnother: boolean;
  canViewAppointment: boolean;
  canContactSupport: boolean;
}

/**
 * Centralized single source of truth for payment transaction row, card, and
 * detail page actions across desktop tables, mobile cards, and receipt views.
 */
export function getPaymentTransactionActions(
  payment: PaymentListItem,
  options?: { nowMs?: number }
): PaymentTransactionActions {
  const nowMs = options?.nowMs ?? Date.now();
  const isPaid = payment.paymentStatus === "Paid";
  const requiresReconciliation =
    payment.gatewayStatus === "REQUIRES_RECONCILIATION";
  const isProcessing =
    !isPaid && payment.gatewayStatus === "PROCESSING";
  const isCancelledAppointment =
    !isPaid && payment.appointmentStatus === "Cancelled";
  const isSupersededAttempt =
    !isPaid &&
    (Boolean(payment.latestAppointmentPaid) ||
      payment.appointmentStatus === "Confirmed" ||
      payment.appointmentStatus === "Completed");

  const holdExpired =
    !isPaid &&
    !isCancelledAppointment &&
    !isSupersededAttempt &&
    (payment.gatewayStatus === "EXPIRED" ||
      isReservationTimestampExpired(
        payment.reservationExpiresAt,
        computeServerClockOffsetMs(payment.serverTime, nowMs),
        nowMs
      ));

  const receiptReady = isPaid && !requiresReconciliation && Boolean(payment.receiptAvailable);
  const receiptPreparing =
    isPaid && !requiresReconciliation && !payment.receiptAvailable;

  const isEligibleUnpaidHold =
    !isPaid &&
    !isProcessing &&
    !isCancelledAppointment &&
    !isSupersededAttempt &&
    !holdExpired &&
    payment.appointmentStatus === "Pending";

  const canRetryPayment =
    isEligibleUnpaidHold &&
    payment.gatewayStatus === "FAILED" &&
    payment.canRetry;
  const canResumePayment =
    isEligibleUnpaidHold &&
    payment.gatewayStatus === "CANCELLED" &&
    payment.canRetry;
  const canCompletePayment =
    isEligibleUnpaidHold &&
    payment.gatewayStatus === "PENDING";

  const canBookAnother =
    !isPaid &&
    (holdExpired || isCancelledAppointment) &&
    Boolean(payment.doctor.id);

  return {
    isPaid,
    isProcessing,
    isExpired: holdExpired,
    isCancelledAppointment,
    isSupersededAttempt,
    requiresReconciliation,
    receiptPreparing,
    canViewDetails: true,
    canViewInvoice: receiptReady,
    canDownloadReceipt: receiptReady,
    canPrintInvoice: receiptReady,
    canCompletePayment,
    canRetryPayment,
    canResumePayment,
    canCheckPaymentStatus:
      isProcessing && Boolean(payment.paymentReference || payment.id),
    canBookAnother,
    canViewAppointment: Boolean(payment.appointmentId),
    canContactSupport: true,
  };
}

export function buildSafeInvoiceFilename(
  invoiceNumber?: string | null,
  transactionId?: string | null
): string {
  const ref = invoiceNumber?.trim() || transactionId?.trim() || "Receipt";
  return sanitizeDownloadFilename(`CareSync-Invoice-${ref}.pdf`);
}

/**
 * Validates that a binary receipt response is genuinely a PDF document
 * and never treats a disguised JSON/HTML error payload as a valid receipt.
 */
export async function validatePdfBlobResponse(blob: Blob): Promise<void> {
  if (!blob || blob.size === 0) {
    throw new ApiClientError({
      status: 502,
      code: "EMPTY_RECEIPT_FILE",
      message: "Received an empty PDF receipt from the server.",
    });
  }

  const normalizedType = blob.type.toLowerCase();

  if (normalizedType.includes("application/json")) {
    let extractedMessage = "Unable to download the PDF receipt.";
    try {
      const text = await blob.text();
      const parsed = JSON.parse(text) as { message?: string };
      if (typeof parsed?.message === "string" && parsed.message.trim()) {
        extractedMessage = parsed.message.trim();
      }
    } catch {
      // Ignore parse failures and keep safe message
    }
    throw new ApiClientError({
      status: 502,
      code: "INVALID_PDF_JSON",
      message: extractedMessage,
    });
  }

  if (normalizedType.includes("text/html") || normalizedType.includes("text/plain")) {
    throw new ApiClientError({
      status: 502,
      code: "INVALID_PDF_HTML",
      message:
        "The server returned a webpage instead of an authenticated PDF receipt.",
    });
  }

  if (
    typeof blob.slice === "function" &&
    typeof blob.slice(0, 5).text === "function"
  ) {
    const header = await blob.slice(0, 5).text();
    if (header && !header.startsWith("%PDF-")) {
      throw new ApiClientError({
        status: 502,
        code: "CORRUPT_PDF_HEADER",
        message: "The downloaded file did not contain a valid PDF header.",
      });
    }
  }
}
