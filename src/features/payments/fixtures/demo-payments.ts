import type { PaymentStatusRecord } from "@/features/payments/types/payment.types";

/**
 * Isolated development-only payment status examples for local UI preview when
 * NEXT_PUBLIC_ENABLE_DEMO_DATA=true in development.
 * NEVER active in production builds and NEVER accepts query-param payment bypasses.
 */
export function getDemoPaymentStatusByRef(
  reference: string
): PaymentStatusRecord | null {
  const now = Date.now();
  const baseDoctor = {
    id: "preview-doc-cardiology-1",
    name: "Dr. Ayesha Rahman",
    departmentName: "Cardiology",
    clinicName: "Square Hospitals Ltd.",
    clinicCity: "Dhaka",
    isVerified: true,
  };

  switch (reference) {
    case "demo-pay-success":
      return {
        paymentId: "preview-pay-001",
        paymentReference: "demo-pay-success",
        transactionId: "CS-SSL-DEMO-901245",
        appointmentId: "preview-apt-paid-1",
        appointmentReference: "CS-DEV-7421",
        paymentStatus: "Paid",
        gatewayStatus: "SUCCESS",
        appointmentStatus: "Confirmed",
        consultationProgress: "Pending",
        amount: 1500,
        currency: "BDT",
        paidAt: new Date(now - 30_000).toISOString(),
        canRetry: false,
        doctor: baseDoctor,
        consultationMode: "Online",
        startAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
        endAt: new Date(now + 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
        serverTime: new Date(now).toISOString(),
        isDemoPreview: true,
      };

    case "demo-pay-failed":
      return {
        paymentId: "preview-pay-002",
        paymentReference: "demo-pay-failed",
        transactionId: "CS-SSL-DEMO-901246",
        appointmentId: "preview-apt-pending-1",
        appointmentReference: "CS-DEV-7422",
        paymentStatus: "Unpaid",
        gatewayStatus: "FAILED",
        appointmentStatus: "Pending",
        consultationProgress: "Pending",
        amount: 1500,
        currency: "BDT",
        paidAt: null,
        canRetry: true,
        failureMessage:
          "The sandbox payment attempt was declined before completion.",
        doctor: baseDoctor,
        consultationMode: "In-Person",
        clinicName: "Square Hospitals Ltd.",
        clinicAddress: "18/F Bir Uttam Qazi Nuruzzaman Sarak, Panthapath, Dhaka",
        startAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
        endAt: new Date(now + 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
        reservationExpiresAt: new Date(now + 8 * 60 * 1000).toISOString(),
        serverTime: new Date(now).toISOString(),
        isDemoPreview: true,
      };

    case "demo-pay-cancelled":
      return {
        paymentId: "preview-pay-003",
        paymentReference: "demo-pay-cancelled",
        transactionId: "CS-SSL-DEMO-901247",
        appointmentId: "preview-apt-pending-2",
        appointmentReference: "CS-DEV-7423",
        paymentStatus: "Unpaid",
        gatewayStatus: "CANCELLED",
        appointmentStatus: "Pending",
        consultationProgress: "Pending",
        amount: 1200,
        currency: "BDT",
        paidAt: null,
        canRetry: true,
        doctor: baseDoctor,
        consultationMode: "Online",
        startAt: new Date(now + 48 * 60 * 60 * 1000).toISOString(),
        endAt: new Date(now + 48 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
        reservationExpiresAt: new Date(now + 7 * 60 * 1000).toISOString(),
        serverTime: new Date(now).toISOString(),
        isDemoPreview: true,
      };

    case "demo-pay-reconcile":
      return {
        paymentId: "preview-pay-004",
        paymentReference: "demo-pay-reconcile",
        transactionId: "CS-SSL-DEMO-901248",
        appointmentId: "preview-apt-expired-paid",
        appointmentReference: "CS-DEV-7424",
        paymentStatus: "Paid",
        gatewayStatus: "REQUIRES_RECONCILIATION",
        appointmentStatus: "Cancelled",
        consultationProgress: "Pending",
        amount: 1500,
        currency: "BDT",
        paidAt: new Date(now - 20_000).toISOString(),
        canRetry: false,
        doctor: baseDoctor,
        consultationMode: "Online",
        serverTime: new Date(now).toISOString(),
        isDemoPreview: true,
      };

    default:
      return null;
  }
}
