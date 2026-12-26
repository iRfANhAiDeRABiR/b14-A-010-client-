import {
  ADMIN_ANALYTICS_PERIOD_OPTIONS,
  DEFAULT_ADMIN_ANALYTICS_PERIOD,
} from "@/constants/admin";
import type { AnalyticsGroupBy } from "@/features/analytics/types/analytics.types";
import type { SupportTicketStatus } from "@/features/contact/types/contact.types";
import type {
  AdminAnalyticsFilters,
  AdminAnalyticsPeriodPreset,
  AdminTicketCanonicalStatus,
  AdminTransactionStatus,
} from "@/features/admin/types/admin-operations.types";
import {
  addDaysToDateString,
  getDhakaTodayDateString,
  isValidDateString,
} from "@/features/schedule/utils/schedule-date.utils";

function formatYmdParts(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getDaysInCalendarMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function shiftYearMonth(
  year: number,
  month: number,
  deltaMonths: number
): { year: number; month: number } {
  const zeroIndexed = year * 12 + (month - 1) + deltaMonths;
  const nextYear = Math.floor(zeroIndexed / 12);
  const nextMonth = ((zeroIndexed % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}

export interface ResolvedAdminReportingPeriod {
  preset: AdminAnalyticsPeriodPreset;
  label: string;
  startDate?: string;
  endDate?: string;
  interval: AnalyticsGroupBy;
}

export function getAdminPeriodLabel(
  preset: AdminAnalyticsPeriodPreset
): string {
  return (
    ADMIN_ANALYTICS_PERIOD_OPTIONS.find((opt) => opt.value === preset)?.label ??
    "Last 6 Months"
  );
}

export function resolveAdminReportingPeriod(params: {
  preset?: AdminAnalyticsPeriodPreset;
  startDate?: string;
  endDate?: string;
  interval?: AnalyticsGroupBy;
  referenceDate?: Date;
}): ResolvedAdminReportingPeriod {
  const todayStr = getDhakaTodayDateString(params.referenceDate);
  const [yearStr, monthStr] = todayStr.split("-");
  const currentYear = Number(yearStr);
  const currentMonth = Number(monthStr);

  if (
    params.preset === "custom" &&
    params.startDate &&
    params.endDate &&
    isValidDateString(params.startDate) &&
    isValidDateString(params.endDate) &&
    params.startDate <= params.endDate
  ) {
    const startMs = new Date(`${params.startDate}T00:00:00Z`).getTime();
    const endMs = new Date(`${params.endDate}T00:00:00Z`).getTime();
    const diffDays =
      Math.round((endMs - startMs) / (24 * 60 * 60 * 1000)) + 1;
    const defaultInterval: AnalyticsGroupBy =
      diffDays <= 35 ? "day" : diffDays <= 105 ? "week" : "month";

    return {
      preset: "custom",
      label: `${params.startDate} to ${params.endDate}`,
      startDate: params.startDate,
      endDate: params.endDate,
      interval: params.interval ?? defaultInterval,
    };
  }

  const preset =
    params.preset && params.preset !== "custom"
      ? params.preset
      : DEFAULT_ADMIN_ANALYTICS_PERIOD;

  switch (preset) {
    case "today":
      return {
        preset,
        label: "Today",
        startDate: todayStr,
        endDate: todayStr,
        interval: params.interval ?? "day",
      };

    case "last7days":
      return {
        preset,
        label: "Last 7 Days",
        startDate: addDaysToDateString(todayStr, -6),
        endDate: todayStr,
        interval: params.interval ?? "day",
      };

    case "last30days":
      return {
        preset,
        label: "Last 30 Days",
        startDate: addDaysToDateString(todayStr, -29),
        endDate: todayStr,
        interval: params.interval ?? "day",
      };

    case "last3months": {
      const start = shiftYearMonth(currentYear, currentMonth, -2);
      return {
        preset,
        label: "Last 3 Months",
        startDate: formatYmdParts(start.year, start.month, 1),
        endDate: todayStr,
        interval: params.interval ?? "month",
      };
    }

    case "last6months": {
      const start = shiftYearMonth(currentYear, currentMonth, -5);
      return {
        preset,
        label: "Last 6 Months",
        startDate: formatYmdParts(start.year, start.month, 1),
        endDate: todayStr,
        interval: params.interval ?? "month",
      };
    }

    case "last12months": {
      const start = shiftYearMonth(currentYear, currentMonth, -11);
      return {
        preset,
        label: "Last 12 Months",
        startDate: formatYmdParts(start.year, start.month, 1),
        endDate: todayStr,
        interval: params.interval ?? "month",
      };
    }

    case "thisYear":
      return {
        preset,
        label: "This Year",
        startDate: formatYmdParts(currentYear, 1, 1),
        endDate: todayStr,
        interval: params.interval ?? "month",
      };

    case "allTime":
    default:
      return {
        preset: "allTime",
        label: "All Time",
        interval: params.interval ?? "month",
      };
  }
}

export function toAdminAnalyticsQueryFilters(
  period: ResolvedAdminReportingPeriod
): AdminAnalyticsFilters {
  return {
    ...(period.startDate ? { startDate: period.startDate } : {}),
    ...(period.endDate ? { endDate: period.endDate } : {}),
    interval: period.interval,
    timezone: "Asia/Dhaka",
  };
}

export function resolveTransactionOrTicketDateBounds(params: {
  preset: string;
  startDate?: string;
  endDate?: string;
  referenceDate?: Date;
}): { startDate?: string; endDate?: string } {
  if (params.preset === "custom") {
    return {
      startDate: params.startDate,
      endDate: params.endDate,
    };
  }

  const todayStr = getDhakaTodayDateString(params.referenceDate);
  const [yearStr, monthStr] = todayStr.split("-");
  const currentYear = Number(yearStr);
  const currentMonth = Number(monthStr);

  switch (params.preset) {
    case "today":
      return { startDate: todayStr, endDate: todayStr };
    case "upcoming":
      return { startDate: todayStr };
    case "previous":
      return { endDate: addDaysToDateString(todayStr, -1) };
    case "last7days":
      return { startDate: addDaysToDateString(todayStr, -6), endDate: todayStr };
    case "last30days":
      return {
        startDate: addDaysToDateString(todayStr, -29),
        endDate: todayStr,
      };
    case "thisMonth":
      return {
        startDate: formatYmdParts(currentYear, currentMonth, 1),
        endDate: todayStr,
      };
    case "previousMonth": {
      const prev = shiftYearMonth(currentYear, currentMonth, -1);
      return {
        startDate: formatYmdParts(prev.year, prev.month, 1),
        endDate: formatYmdParts(
          prev.year,
          prev.month,
          getDaysInCalendarMonth(prev.year, prev.month)
        ),
      };
    }
    case "thisYear":
      return { startDate: formatYmdParts(currentYear, 1, 1), endDate: todayStr };
    default:
      return {};
  }
}

export interface PercentageComparisonDisplay {
  text: string;
  direction: "up" | "down" | "neutral" | "unavailable";
  isPositive: boolean | null;
}

/**
 * Formats percentage deltas strictly guarding against NaN, Infinity, or null baselines.
 */
export function formatPercentageChange(
  pct: number | null | undefined,
  suffix = "vs previous period"
): PercentageComparisonDisplay {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) {
    return {
      text: "",
      direction: "unavailable",
      isPositive: null,
    };
  }

  if (Math.abs(pct) < 0.05) {
    return {
      text: `0% ${suffix}`,
      direction: "neutral",
      isPositive: null,
    };
  }

  const rounded = Math.abs(pct).toFixed(1);
  if (pct > 0) {
    return {
      text: `+${rounded}% ${suffix}`,
      direction: "up",
      isPositive: true,
    };
  }

  return {
    text: `-${rounded}% ${suffix}`,
    direction: "down",
    isPositive: false,
  };
}

export function normalizeTicketStatus(
  rawStatus: string | null | undefined
): SupportTicketStatus {
  const lower = (rawStatus ?? "").trim().toLowerCase();
  if (lower === "in-progress" || lower === "in progress") {
    return "In Progress";
  }
  if (lower === "resolved") {
    return "Resolved";
  }
  return "Open";
}

export function toTicketCanonicalStatus(
  rawStatus: string | null | undefined
): AdminTicketCanonicalStatus {
  const lower = (rawStatus ?? "").trim().toLowerCase();
  if (lower === "in-progress" || lower === "in progress") {
    return "in-progress";
  }
  if (lower === "resolved") {
    return "resolved";
  }
  return "open";
}

export function getTransactionStatusBadgeConfig(
  status: AdminTransactionStatus
): { label: string; className: string } {
  switch (status) {
    case "Successful":
      return {
        label: "Successful",
        className:
          "border-success-border bg-success-subtle text-success",
      };
    case "Pending":
      return {
        label: "Pending",
        className:
          "border-warning-border bg-warning-subtle text-warning",
      };
    case "Failed":
      return {
        label: "Failed",
        className:
          "border-destructive-border bg-destructive-subtle text-destructive",
      };
    case "Cancelled":
      return {
        label: "Cancelled",
        className:
          "border-border bg-muted text-muted-foreground",
      };
    case "Refunded":
      return {
        label: "Refunded",
        className:
          "border-info-border bg-info-subtle text-info",
      };
    default:
      return {
        label: status || "Unknown",
        className:
          "border-border bg-muted text-muted-foreground",
      };
  }
}
