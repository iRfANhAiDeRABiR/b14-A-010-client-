import type {
  MonthlyEarningsBreakdownRow,
  OperatorAnalyticsData,
} from "@/features/analytics/types/analytics.types";
import {
  formatYearMonthLong,
  sortMonthlyBreakdown,
} from "@/features/analytics/utils/chart-data.utils";

const FORMULA_TRIGGER_REGEX = /^[=+\-@\t\r]/;

/**
 * Prevents spreadsheet CSV formula injection by prefixing cells beginning with
 * formula characters cleanly and RFC-4180 quoting any separators or quotes.
 */
export function sanitizeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }

  const raw = String(value);
  const neutralized = FORMULA_TRIGGER_REGEX.test(raw) ? `'${raw}` : raw;

  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildAnalyticsReportFilename(
  dateFrom?: string | null,
  dateTo?: string | null
): string {
  const safeFrom = (dateFrom || "all").replace(/[^0-9A-Za-z_-]/g, "");
  const safeTo = (dateTo || "current").replace(/[^0-9A-Za-z_-]/g, "");
  return `CareSync-Earnings-${safeFrom}-${safeTo}.csv`;
}

/**
 * Serializes aggregate reporting data ONLY into UTF-8 BOM CSV format.
 * Intentionally excludes all patient names, IDs, symptoms, or payment credentials.
 */
export function serializeAnalyticsReportCsv(
  report: OperatorAnalyticsData,
  options?: { periodLabel?: string }
): string {
  const lines: string[] = [];

  lines.push(
    [
      "CareSync Aggregate Earnings & Consultation Report",
      options?.periodLabel || "Selected Reporting Period",
      report.period?.dateFrom || "All Time",
      report.period?.dateTo || "Current",
    ]
      .map(sanitizeCsvCell)
      .join(",")
  );
  lines.push("");

  // Aggregate Monthly Table Headers
  lines.push(
    [
      "Reporting Month",
      "Total Appointments",
      "Completed Consultations",
      "Cancelled Appointments",
      "Verified Paid Transactions",
      `Verified Gross Revenue (${report.summary.currency || "BDT"})`,
      "Average Patient Rating",
      "Total Reviews",
    ]
      .map(sanitizeCsvCell)
      .join(",")
  );

  const orderedRows: MonthlyEarningsBreakdownRow[] = sortMonthlyBreakdown(
    report.monthlyBreakdown,
    "asc"
  );

  for (const row of orderedRows) {
    const monthLabel =
      row.label || formatYearMonthLong(row.year, row.month);
    lines.push(
      [
        monthLabel,
        row.totalAppointments,
        row.completedAppointments,
        row.cancelledAppointments,
        row.paidTransactions,
        row.revenue,
        row.averageRating !== null && row.averageRating !== undefined
          ? row.averageRating.toFixed(2)
          : "N/A",
        row.reviewCount ?? 0,
      ]
        .map(sanitizeCsvCell)
        .join(",")
    );
  }

  lines.push("");
  lines.push(
    [
      "Period Summary Total",
      report.summary.totalAppointments,
      report.summary.completedAppointments,
      report.summary.cancelledAppointments,
      report.summary.paidTransactions,
      report.summary.totalRevenue,
      report.summary.averageRating !== null &&
      report.summary.averageRating !== undefined
        ? report.summary.averageRating.toFixed(2)
        : "N/A",
      report.summary.totalReviews,
    ]
      .map(sanitizeCsvCell)
      .join(",")
  );

  // Prefix UTF-8 BOM for seamless Excel / Unicode spreadsheet decoding
  return `\uFEFF${lines.join("\r\n")}`;
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}
