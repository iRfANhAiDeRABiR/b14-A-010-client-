import {
  addDaysToDateString,
  getDhakaTodayDateString,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import type {
  PaymentDatePreset,
  PaymentGatewayOutcome,
  PaymentListItem,
} from "@/features/payments/types/payment.types";
import { formatCurrency } from "@/utils";

export const PAYMENT_SORT_LABELS = {
  newest: "Newest First",
  oldest: "Oldest First",
  amount_desc: "Amount: High to Low",
  amount_asc: "Amount: Low to High",
} as const;

export const PAYMENT_DATE_PRESET_LABELS: Record<PaymentDatePreset, string> = {
  all: "All Time",
  today: "Today",
  last_7_days: "Last 7 Days",
  last_30_days: "Last 30 Days",
  this_month: "This Month",
  previous_month: "Previous Month",
  custom: "Custom Range",
};

export const GATEWAY_OUTCOME_LABELS: Record<PaymentGatewayOutcome, string> = {
  PENDING: "Awaiting Checkout",
  PROCESSING: "Verifying",
  SUCCESS: "Successful",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
  REQUIRES_RECONCILIATION: "Reconciliation Needed",
};

/**
 * Formats consultation monetary values consistently in BDT across dashboard,
 * payment history, transaction details, and invoices without minor-unit guesswork.
 */
export function formatBdtAmount(
  amount: number | null | undefined,
  currency = "BDT"
): string {
  const safe =
    typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  if (currency && currency.toUpperCase() !== "BDT") {
    return `${currency.toUpperCase()} ${safe.toLocaleString("en-US")}`;
  }
  return formatCurrency(safe);
}

/**
 * Computes inclusive YYYY-MM-DD bounds anchored strictly to Asia/Dhaka calendar dates.
 */
export function resolveDateRangeFromPreset(
  preset: PaymentDatePreset,
  referenceTodayDhaka = getDhakaTodayDateString()
): { dateFrom?: string; dateTo?: string } {
  if (preset === "all" || preset === "custom") {
    return {};
  }

  if (preset === "today") {
    return { dateFrom: referenceTodayDhaka, dateTo: referenceTodayDhaka };
  }

  if (preset === "last_7_days") {
    return {
      dateFrom: addDaysToDateString(referenceTodayDhaka, -6),
      dateTo: referenceTodayDhaka,
    };
  }

  if (preset === "last_30_days") {
    return {
      dateFrom: addDaysToDateString(referenceTodayDhaka, -29),
      dateTo: referenceTodayDhaka,
    };
  }

  const [yearStr, monthStr] = referenceTodayDhaka.split("-");
  const year = Number.parseInt(yearStr, 10);
  const month = Number.parseInt(monthStr, 10);

  if (preset === "this_month") {
    const start = `${yearStr}-${monthStr}-01`;
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return {
      dateFrom: start,
      dateTo: `${yearStr}-${monthStr}-${String(lastDay).padStart(2, "0")}`,
    };
  }

  // previous_month
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevMonthStr = String(prevMonth).padStart(2, "0");
  const lastDayPrev = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();

  return {
    dateFrom: `${prevYear}-${prevMonthStr}-01`,
    dateTo: `${prevYear}-${prevMonthStr}-${String(lastDayPrev).padStart(2, "0")}`,
  };
}

/**
 * Returns the accurate timestamp and semantic label so unpaid/failed attempts
 * never present a creation timestamp as a verified payment date.
 */
export function getPaymentDisplayTimestamp(
  payment: Pick<PaymentListItem, "paymentStatus" | "gatewayStatus" | "paidAt" | "createdAt">
): {
  label: string;
  isoString: string;
  dhakaDate: string | null;
} {
  if (payment.paymentStatus === "Paid" && payment.paidAt) {
    return {
      label: "Paid On",
      isoString: payment.paidAt,
      dhakaDate: getSlotDateInDhaka(payment.paidAt),
    };
  }

  if (payment.gatewayStatus === "PROCESSING") {
    return {
      label: "Verifying Since",
      isoString: payment.createdAt,
      dhakaDate: getSlotDateInDhaka(payment.createdAt),
    };
  }

  if (
    payment.gatewayStatus === "FAILED" ||
    payment.gatewayStatus === "CANCELLED" ||
    payment.gatewayStatus === "EXPIRED"
  ) {
    return {
      label: "Attempted On",
      isoString: payment.createdAt,
      dhakaDate: getSlotDateInDhaka(payment.createdAt),
    };
  }

  return {
    label: "Initiated On",
    isoString: payment.createdAt,
    dhakaDate: getSlotDateInDhaka(payment.createdAt),
  };
}

export function truncateTransactionRef(
  value: string,
  headLength = 10,
  tailLength = 5
): string {
  const clean = value.trim();
  if (clean.length <= headLength + tailLength + 3) {
    return clean;
  }
  return `${clean.slice(0, headLength)}…${clean.slice(-tailLength)}`;
}

export function sanitizePaymentMethodLabel(
  rawMethod: string | null | undefined
): string {
  const clean = rawMethod?.trim();
  if (!clean) {
    return "Online Gateway (SSLCommerz)";
  }
  // Never display numeric sequences resembling card PANs or account numbers
  if (/\d{6,}/.test(clean)) {
    return "SSLCommerz Verified Method";
  }
  return clean;
}
