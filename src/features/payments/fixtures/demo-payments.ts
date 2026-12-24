import { addDaysToDateString, getDhakaTodayDateString } from "@/features/appointments/utils/availability.utils";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import {
  DEFAULT_PAYMENT_LIMIT,
  DEFAULT_PAYMENT_PAGE,
} from "@/features/payments/schemas/payment-filter.schema";
import type {
  ConsultationInvoice,
  PatientPaymentFilters,
  PatientPaymentSummary,
  PaymentDetailsRecord,
  PaymentHistoryResponse,
  PaymentStatusRecord,
} from "@/features/payments/types/payment.types";
import { resolveDateRangeFromPreset } from "@/features/payments/utils/payment-format.utils";
import { ApiClientError } from "@/lib/api";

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
        paymentId: "preview-pay-9001",
        paymentReference: "demo-pay-success",
        transactionId: "CS-SSL-DEV-9001",
        appointmentId: "preview-apt-confirmed-online-1",
        appointmentReference: "CS-DEV-9001",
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
        invoiceNumber: "INV-DEV-2026-9001",
        receiptAvailable: true,
        isDemoPreview: true,
      };

    case "demo-pay-failed":
      return {
        paymentId: "preview-pay-002",
        paymentReference: "demo-pay-failed",
        transactionId: "CS-SSL-DEMO-901246",
        appointmentId: "preview-apt-pending-1",
        appointmentReference: "CS-DEV-9003",
        paymentStatus: "Unpaid",
        gatewayStatus: "FAILED",
        appointmentStatus: "Pending",
        consultationProgress: "Pending",
        amount: 1000,
        currency: "BDT",
        paidAt: null,
        canRetry: true,
        failureMessage:
          "The sandbox payment attempt was declined before completion.",
        doctor: baseDoctor,
        consultationMode: "Online",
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
        appointmentId: "preview-apt-pending-1",
        appointmentReference: "CS-DEV-9003",
        paymentStatus: "Unpaid",
        gatewayStatus: "CANCELLED",
        appointmentStatus: "Pending",
        consultationProgress: "Pending",
        amount: 1000,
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
        paymentId: "preview-pay-reconcile",
        paymentReference: "demo-pay-reconcile",
        transactionId: "CS-SSL-DEMO-901248",
        appointmentId: "preview-apt-expired-8",
        appointmentReference: "CS-DEV-9008",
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
        receiptAvailable: false,
        isDemoPreview: true,
      };

    default:
      return null;
  }
}

interface DemoSeedStore {
  payments: PaymentDetailsRecord[];
  invoices: Map<string, ConsultationInvoice>;
}

let cachedDemoStore: DemoSeedStore | null = null;

function buildDemoPaymentStore(): DemoSeedStore {
  if (cachedDemoStore) {
    return cachedDemoStore;
  }

  const nowMs = Date.now();
  const todayDhaka = getDhakaTodayDateString();
  const tomorrowDhaka = addDaysToDateString(todayDhaka, 1);
  const in3DaysDhaka = addDaysToDateString(todayDhaka, 3);
  const in5DaysDhaka = addDaysToDateString(todayDhaka, 5);
  const prevMonthRange = resolveDateRangeFromPreset("previous_month", todayDhaka);
  const prevMonthMid = prevMonthRange.dateFrom
    ? addDaysToDateString(prevMonthRange.dateFrom, 10)
    : addDaysToDateString(todayDhaka, -25);
  const prevMonthLate = prevMonthRange.dateFrom
    ? addDaysToDateString(prevMonthRange.dateFrom, 18)
    : addDaysToDateString(todayDhaka, -20);

  const d0 = DEMO_CATALOG_DOCTORS[0];
  const d1 = DEMO_CATALOG_DOCTORS[1];
  const d2 = DEMO_CATALOG_DOCTORS[2];
  const d3 = DEMO_CATALOG_DOCTORS[3];
  const d4 = DEMO_CATALOG_DOCTORS[4];
  const d5 = DEMO_CATALOG_DOCTORS[5];

  const payments: PaymentDetailsRecord[] = [];
  const invoices = new Map<string, ConsultationInvoice>();

  const registerPaidRecord = (record: PaymentDetailsRecord, regNumber: string, docDisplayName?: string) => {
    payments.push(record);
    if (record.paymentStatus === "Paid" && record.receiptAvailable && record.invoiceNumber) {
      invoices.set(record.id, {
        invoiceNumber: record.invoiceNumber,
        paymentId: record.id,
        transactionId: record.transactionId,
        appointmentId: record.appointmentId,
        appointmentReference: record.appointmentReference,
        issuedAt: record.issuedAt ?? record.paidAt ?? record.createdAt,
        paidAt: record.paidAt ?? record.createdAt,
        currency: "BDT",
        patientName: record.patientName ?? "Nusrat Jahan",
        doctorName: docDisplayName ?? record.doctor.name,
        doctorRegistrationNumber: regNumber,
        department: record.doctor.department,
        clinicName: record.clinicName ?? record.doctor.clinicName,
        clinicAddress: record.clinicAddress,
        consultationMode: record.consultationMode ?? "Online",
        appointmentStartAt: record.startAt ?? record.createdAt,
        appointmentEndAt: record.endAt ?? record.createdAt,
        durationMinutes: 30,
        consultationFee: record.consultationFee ?? record.amount,
        additionalCharges: record.additionalCharges,
        totalPaid: record.totalPaid ?? record.amount,
        paymentStatus: "Paid",
        paymentMethod: record.paymentMethod ?? "SSLCommerz Sandbox (bKash)",
        isSandbox: true,
        isDemoPreview: true,
      });
    }
  };

  // 1. Verified Paid matching CS-DEV-9001
  registerPaidRecord(
    {
      id: "preview-pay-9001",
      paymentReference: "demo-pay-success",
      transactionId: "CS-SSL-DEV-9001",
      appointmentId: "preview-apt-confirmed-online-1",
      appointmentReference: "CS-DEV-9001",
      doctor: {
        id: d0.id,
        name: d0.fullName,
        department: d0.department.name,
        profileImage: d0.profileImage,
        registrationNumber: "BMDC-SYNTHETIC-9001",
        clinicName: d0.clinic.name,
      },
      patientName: "Nusrat Jahan",
      consultationMode: "Online",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      gatewayStatus: "SUCCESS",
      amount: d0.consultationFee ?? 1500,
      consultationFee: d0.consultationFee ?? 1500,
      totalPaid: d0.consultationFee ?? 1500,
      currency: "BDT",
      paymentMethod: "SSLCommerz Sandbox (bKash)",
      invoiceNumber: "INV-DEV-2026-9001",
      paidAt: `${todayDhaka}T09:15:00+06:00`,
      issuedAt: `${todayDhaka}T09:15:05+06:00`,
      createdAt: `${todayDhaka}T09:12:00+06:00`,
      startAt: `${tomorrowDhaka}T10:30:00+06:00`,
      endAt: `${tomorrowDhaka}T11:00:00+06:00`,
      clinicName: d0.clinic.name,
      clinicAddress: `${d0.clinic.name}, ${d0.clinic.city}`,
      receiptAvailable: true,
      invoiceAvailable: true,
      canRetry: false,
      isSandbox: true,
      isDemoPreview: true,
    },
    "BMDC-SYNTHETIC-9001"
  );

  // Earlier failed & cancelled attempts for CS-DEV-9001 (must NOT count as pending debt)
  payments.push(
    {
      id: "preview-pay-fail-hist-9001",
      paymentReference: "preview-ref-fail-hist-1",
      transactionId: "CS-SSL-DEV-FAIL-9001A",
      appointmentId: "preview-apt-confirmed-online-1",
      appointmentReference: "CS-DEV-9001",
      doctor: {
        id: d0.id,
        name: d0.fullName,
        department: d0.department.name,
        profileImage: d0.profileImage,
      },
      consultationMode: "Online",
      appointmentStatus: "Confirmed",
      paymentStatus: "Unpaid",
      gatewayStatus: "FAILED",
      amount: d0.consultationFee ?? 1500,
      currency: "BDT",
      paymentMethod: "SSLCommerz Sandbox",
      paidAt: null,
      createdAt: `${todayDhaka}T09:08:00+06:00`,
      receiptAvailable: false,
      canRetry: false,
      latestAppointmentPaid: true,
      failureMessage: "Gateway attempt declined prior to retry.",
      isDemoPreview: true,
    },
    {
      id: "preview-pay-cancel-hist-9001",
      paymentReference: "preview-ref-cancel-hist-1",
      transactionId: "CS-SSL-DEV-CXL-9001B",
      appointmentId: "preview-apt-confirmed-online-1",
      appointmentReference: "CS-DEV-9001",
      doctor: {
        id: d0.id,
        name: d0.fullName,
        department: d0.department.name,
        profileImage: d0.profileImage,
      },
      consultationMode: "Online",
      appointmentStatus: "Confirmed",
      paymentStatus: "Unpaid",
      gatewayStatus: "CANCELLED",
      amount: d0.consultationFee ?? 1500,
      currency: "BDT",
      paymentMethod: "SSLCommerz Sandbox",
      paidAt: null,
      createdAt: `${todayDhaka}T09:04:00+06:00`,
      receiptAvailable: false,
      canRetry: false,
      latestAppointmentPaid: true,
      isDemoPreview: true,
    }
  );

  // 2. Paid matching CS-DEV-9002 (In-Person)
  registerPaidRecord(
    {
      id: "preview-pay-9002",
      paymentReference: "preview-ref-9002",
      transactionId: "CS-SSL-DEV-9002",
      appointmentId: "preview-apt-confirmed-inperson-2",
      appointmentReference: "CS-DEV-9002",
      doctor: {
        id: d1.id,
        name: d1.fullName,
        department: d1.department.name,
        profileImage: d1.profileImage,
        registrationNumber: "BMDC-SYNTHETIC-9002",
        clinicName: d1.clinic.name,
      },
      patientName: "Nusrat Jahan",
      consultationMode: "In-Person",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      gatewayStatus: "SUCCESS",
      amount: d1.consultationFee ?? 1400,
      consultationFee: d1.consultationFee ?? 1400,
      totalPaid: d1.consultationFee ?? 1400,
      currency: "BDT",
      paymentMethod: "SSLCommerz Sandbox (Nagad)",
      invoiceNumber: "INV-DEV-2026-9002",
      paidAt: `${todayDhaka}T11:20:00+06:00`,
      issuedAt: `${todayDhaka}T11:20:10+06:00`,
      createdAt: `${todayDhaka}T11:18:00+06:00`,
      startAt: `${in3DaysDhaka}T14:00:00+06:00`,
      endAt: `${in3DaysDhaka}T14:30:00+06:00`,
      clinicName: d1.clinic.name,
      clinicAddress: `${d1.clinic.name}, ${d1.clinic.city}`,
      receiptAvailable: true,
      invoiceAvailable: true,
      canRetry: false,
      isSandbox: true,
      isDemoPreview: true,
    },
    "BMDC-SYNTHETIC-9002"
  );

  // 3. Active unpaid failed attempt on pending reservation (CS-DEV-9003 — Retry eligible)
  payments.push({
    id: "preview-pay-pending-3",
    paymentReference: "demo-pay-failed",
    transactionId: "CS-SSL-DEV-9003",
    appointmentId: "preview-apt-pending-1",
    appointmentReference: "CS-DEV-9003",
    doctor: {
      id: d2.id,
      name: d2.fullName,
      department: d2.department.name,
      profileImage: d2.profileImage,
      clinicName: d2.clinic.name,
    },
    consultationMode: "Online",
    appointmentStatus: "Pending",
    paymentStatus: "Unpaid",
    gatewayStatus: "FAILED",
    amount: d2.consultationFee ?? 1000,
    currency: "BDT",
    paymentMethod: "SSLCommerz Sandbox",
    paidAt: null,
    createdAt: new Date(nowMs - 4 * 60 * 1000).toISOString(),
    startAt: `${in5DaysDhaka}T18:30:00+06:00`,
    endAt: `${in5DaysDhaka}T19:00:00+06:00`,
    reservationExpiresAt: new Date(nowMs + 9 * 60 * 1000).toISOString(),
    serverTime: new Date(nowMs).toISOString(),
    receiptAvailable: false,
    canRetry: true,
    failureMessage: "Bank OTP verification timed out in sandbox.",
    isDemoPreview: true,
  });

  // 4. Paid with Bangla Unicode doctor name + historical fee snapshot (CS-DEV-9005)
  registerPaidRecord(
    {
      id: "preview-pay-9005",
      paymentReference: "preview-ref-9005",
      transactionId: "CS-SSL-DEV-9005",
      appointmentId: "preview-apt-completed-5",
      appointmentReference: "CS-DEV-9005",
      doctor: {
        id: d0.id,
        name: d0.fullName,
        department: d0.department.name,
        profileImage: d0.profileImage,
        registrationNumber: "BMDC-SYNTHETIC-UNICODE-05",
        clinicName: d0.clinic.name,
      },
      patientName: "Nusrat Jahan (নুসরাত জাহান)",
      consultationMode: "Online",
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      gatewayStatus: "SUCCESS",
      amount: 1200,
      consultationFee: 1200,
      totalPaid: 1200,
      currency: "BDT",
      paymentMethod: "SSLCommerz Sandbox (VISA)",
      invoiceNumber: "INV-DEV-2026-9005",
      paidAt: addDaysToDateString(todayDhaka, -3) + "T10:05:00+06:00",
      issuedAt: addDaysToDateString(todayDhaka, -3) + "T10:06:00+06:00",
      createdAt: addDaysToDateString(todayDhaka, -3) + "T10:00:00+06:00",
      startAt: addDaysToDateString(todayDhaka, -3) + "T11:00:00+06:00",
      endAt: addDaysToDateString(todayDhaka, -3) + "T11:30:00+06:00",
      clinicName: d0.clinic.name,
      clinicAddress: `${d0.clinic.name}, ${d0.clinic.city}`,
      receiptAvailable: true,
      invoiceAvailable: true,
      canRetry: false,
      isSandbox: true,
      isDemoPreview: true,
    },
    "BMDC-SYNTHETIC-UNICODE-05",
    `${d0.fullName} (ডাঃ আয়েশা রহমান)`
  );

  // 5. Paid receipt not yet generated (Scenario 06)
  payments.push({
    id: "preview-pay-noreceipt-9006",
    paymentReference: "preview-ref-noreceipt-9006",
    transactionId: "CS-SSL-DEV-9006",
    appointmentId: "preview-apt-completed-reviewed-6",
    appointmentReference: "CS-DEV-9006",
    doctor: {
      id: d3.id,
      name: d3.fullName,
      department: d3.department.name,
      profileImage: d3.profileImage,
      registrationNumber: "BMDC-SYNTHETIC-9006",
    },
    consultationMode: "In-Person",
    appointmentStatus: "Completed",
    paymentStatus: "Paid",
    gatewayStatus: "SUCCESS",
    amount: d3.consultationFee ?? 1200,
    currency: "BDT",
    paymentMethod: "SSLCommerz Sandbox (bKash)",
    invoiceNumber: null,
    paidAt: addDaysToDateString(todayDhaka, -5) + "T15:10:00+06:00",
    createdAt: addDaysToDateString(todayDhaka, -5) + "T15:05:00+06:00",
    receiptAvailable: false,
    invoiceAvailable: false,
    canRetry: false,
    isDemoPreview: true,
  });

  // 6. Gateway processing, cancelled active, and expired reservation
  payments.push(
    {
      id: "preview-pay-processing-9007",
      paymentReference: "demo-pay-processing",
      transactionId: "CS-SSL-DEV-PROC-9007",
      appointmentId: "preview-apt-pending-1",
      appointmentReference: "CS-DEV-9007",
      doctor: {
        id: d4.id,
        name: d4.fullName,
        department: d4.department.name,
        profileImage: d4.profileImage,
      },
      consultationMode: "Online",
      appointmentStatus: "Pending",
      paymentStatus: "Unpaid",
      gatewayStatus: "PROCESSING",
      amount: d4.consultationFee ?? 1100,
      currency: "BDT",
      paymentMethod: "SSLCommerz Sandbox",
      paidAt: null,
      createdAt: new Date(nowMs - 2 * 60 * 1000).toISOString(),
      reservationExpiresAt: new Date(nowMs + 7 * 60 * 1000).toISOString(),
      serverTime: new Date(nowMs).toISOString(),
      receiptAvailable: false,
      canRetry: false,
      isDemoPreview: true,
    },
    {
      id: "preview-pay-expired-9008",
      paymentReference: "preview-ref-expired-9008",
      transactionId: "CS-SSL-DEV-EXP-9008",
      appointmentId: "preview-apt-expired-8",
      appointmentReference: "CS-DEV-9008",
      doctor: {
        id: d5.id,
        name: d5.fullName,
        department: d5.department.name,
        profileImage: d5.profileImage,
      },
      consultationMode: "Online",
      appointmentStatus: "Pending",
      paymentStatus: "Unpaid",
      gatewayStatus: "EXPIRED",
      amount: d5.consultationFee ?? 1300,
      currency: "BDT",
      paymentMethod: "SSLCommerz Sandbox",
      paidAt: null,
      createdAt: addDaysToDateString(todayDhaka, -2) + "T14:00:00+06:00",
      reservationExpiresAt: addDaysToDateString(todayDhaka, -2) + "T14:10:00+06:00",
      receiptAvailable: false,
      canRetry: false,
      isDemoPreview: true,
    }
  );

  // Additional historical Paid transactions across current & previous months for multi-page pagination (24 total items)
  const poolDocs = [d0, d1, d2, d3, d4, d5];
  for (let i = 1; i <= 15; i += 1) {
    const doc = poolDocs[i % poolDocs.length];
    const isPrevMonth = i >= 6;
    const baseDay = isPrevMonth
      ? i % 2 === 0
        ? prevMonthMid
        : prevMonthLate
      : addDaysToDateString(todayDhaka, -(i % 4) - 1);
    const idNum = 9010 + i;
    const fee = 900 + (i % 5) * 200;

    registerPaidRecord(
      {
        id: `preview-pay-${idNum}`,
        paymentReference: `preview-ref-${idNum}`,
        transactionId: `CS-SSL-DEV-${idNum}`,
        appointmentId: `preview-apt-hist-${idNum}`,
        appointmentReference: `CS-DEV-${idNum}`,
        doctor: {
          id: doc.id,
          name: doc.fullName,
          department: doc.department.name,
          profileImage: doc.profileImage,
          registrationNumber: `BMDC-SYNTHETIC-${idNum}`,
          clinicName: doc.clinic.name,
        },
        patientName: "Nusrat Jahan",
        consultationMode: i % 2 === 0 ? "Online" : "In-Person",
        appointmentStatus: "Completed",
        paymentStatus: "Paid",
        gatewayStatus: "SUCCESS",
        amount: fee,
        consultationFee: fee,
        totalPaid: fee,
        currency: "BDT",
        paymentMethod: i % 3 === 0 ? "SSLCommerz Sandbox (Mastercard)" : "SSLCommerz Sandbox (bKash)",
        invoiceNumber: `INV-DEV-2026-${idNum}`,
        paidAt: `${baseDay}T12:15:00+06:00`,
        issuedAt: `${baseDay}T12:16:00+06:00`,
        createdAt: `${baseDay}T12:10:00+06:00`,
        startAt: `${baseDay}T16:00:00+06:00`,
        endAt: `${baseDay}T16:30:00+06:00`,
        clinicName: doc.clinic.name,
        clinicAddress: `${doc.clinic.name}, ${doc.clinic.city}`,
        receiptAvailable: true,
        invoiceAvailable: true,
        canRetry: false,
        isSandbox: true,
        isDemoPreview: true,
      },
      `BMDC-SYNTHETIC-${idNum}`
    );
  }

  cachedDemoStore = { payments, invoices };
  return cachedDemoStore;
}

export function getDemoPaymentSummary(): PatientPaymentSummary {
  const { payments } = buildDemoPaymentStore();
  const thisMonthBounds = resolveDateRangeFromPreset("this_month");

  const paidPayments = payments.filter((item) => item.paymentStatus === "Paid");
  const totalPaidAmount = paidPayments.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const currentMonthPaidAmount = paidPayments
    .filter((item) => {
      if (!item.paidAt || !thisMonthBounds.dateFrom || !thisMonthBounds.dateTo) {
        return false;
      }
      const paidDate = item.paidAt.slice(0, 10);
      return (
        paidDate >= thisMonthBounds.dateFrom && paidDate <= thisMonthBounds.dateTo
      );
    })
    .reduce((sum, item) => sum + item.amount, 0);

  // Deduplicate active unpaid holds by appointmentId
  const activePendingAppointmentIds = new Set<string>();
  const nowMs = Date.now();
  for (const item of payments) {
    if (
      item.paymentStatus === "Unpaid" &&
      item.appointmentStatus === "Pending" &&
      !item.latestAppointmentPaid &&
      item.gatewayStatus !== "EXPIRED" &&
      (!item.reservationExpiresAt || Date.parse(item.reservationExpiresAt) > nowMs)
    ) {
      activePendingAppointmentIds.add(item.appointmentId);
    }
  }

  return {
    totalPaidAmount,
    paidTransactionCount: paidPayments.length,
    pendingPaymentCount: activePendingAppointmentIds.size,
    currentMonthPaidAmount,
    currency: "BDT",
  };
}

export function queryDemoPaymentHistory(
  filters: PatientPaymentFilters
): PaymentHistoryResponse {
  const { payments } = buildDemoPaymentStore();
  let items = [...payments];

  if (filters.paymentStatus) {
    items = items.filter((item) => item.paymentStatus === filters.paymentStatus);
  }

  if (filters.gatewayStatus) {
    items = items.filter((item) => item.gatewayStatus === filters.gatewayStatus);
  }

  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.transactionId.toLowerCase().includes(q) ||
        item.appointmentReference.toLowerCase().includes(q) ||
        item.doctor.name.toLowerCase().includes(q) ||
        item.doctor.department.toLowerCase().includes(q) ||
        Boolean(item.invoiceNumber?.toLowerCase().includes(q))
    );
  }

  if (filters.dateFrom || filters.dateTo) {
    items = items.filter((item) => {
      const targetIso = item.paidAt ?? item.createdAt;
      const datePart = targetIso.slice(0, 10);
      if (filters.dateFrom && datePart < filters.dateFrom) {
        return false;
      }
      if (filters.dateTo && datePart > filters.dateTo) {
        return false;
      }
      return true;
    });
  }

  items.sort((a, b) => {
    const timeA = Date.parse(a.paidAt ?? a.createdAt);
    const timeB = Date.parse(b.paidAt ?? b.createdAt);

    switch (filters.sort) {
      case "oldest":
        return timeA - timeB || a.id.localeCompare(b.id);
      case "amount_desc":
        return b.amount - a.amount || timeB - timeA || a.id.localeCompare(b.id);
      case "amount_asc":
        return a.amount - b.amount || timeB - timeA || a.id.localeCompare(b.id);
      case "newest":
      default:
        return timeB - timeA || a.id.localeCompare(b.id);
    }
  });

  const limit = filters.limit || DEFAULT_PAYMENT_LIMIT;
  const page = filters.page || DEFAULT_PAYMENT_PAGE;
  const total = items.length;
  const totalPages = Math.max(0, Math.ceil(total / limit));
  const safePage = totalPages > 0 ? Math.min(page, totalPages) : 1;
  const skip = (safePage - 1) * limit;

  return {
    success: true,
    message: "Development preview transactions loaded",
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

export function getDemoPaymentDetailsById(
  paymentId: string
): PaymentDetailsRecord {
  const { payments } = buildDemoPaymentStore();
  const found = payments.find(
    (item) => item.id === paymentId || item.transactionId === paymentId
  );

  if (!found) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Transaction record could not be found.",
    });
  }

  return found;
}

export function getDemoInvoiceByPaymentId(
  paymentId: string
): ConsultationInvoice {
  const { payments, invoices } = buildDemoPaymentStore();
  const payment = payments.find(
    (item) => item.id === paymentId || item.transactionId === paymentId
  );

  if (!payment) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Invoice could not be found.",
    });
  }

  if (payment.paymentStatus !== "Paid") {
    throw new ApiClientError({
      status: 409,
      code: "UNPAID_TRANSACTION",
      message: "Paid consultation receipts cannot be generated for unpaid transactions.",
    });
  }

  const invoice = invoices.get(payment.id);
  if (!invoice) {
    throw new ApiClientError({
      status: 404,
      code: "RECEIPT_UNAVAILABLE",
      message: "Your payment receipt is still being generated. Please try again shortly.",
    });
  }

  return invoice;
}

export function createSyntheticInvoicePdfBlob(
  invoiceOrRef: Pick<ConsultationInvoice, "invoiceNumber" | "transactionId"> | string
): Blob {
  const ref =
    typeof invoiceOrRef === "string"
      ? invoiceOrRef
      : `${invoiceOrRef.invoiceNumber} / ${invoiceOrRef.transactionId}`;
  const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R >> endobj
4 0 obj << /Length 72 >> stream
BT /F1 12 Tf 40 780 Td (CareSync SANDBOX SAMPLE INVOICE - ${ref}) Tj ET
endstream endobj
trailer << /Root 1 0 R >>
%%EOF`;

  return new Blob([pdfContent], { type: "application/pdf" });
}
