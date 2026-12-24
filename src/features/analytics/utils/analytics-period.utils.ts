import {
  DEFAULT_ANALYTICS_PERIOD,
  ANALYTICS_PERIOD_OPTIONS,
} from "@/constants/analytics";
import type {
  AnalyticsFilters,
  AnalyticsGroupBy,
  AnalyticsPeriodPreset,
} from "@/features/analytics/types/analytics.types";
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

export interface ResolvedReportingPeriod {
  preset: AnalyticsPeriodPreset;
  label: string;
  dateFrom?: string;
  dateTo?: string;
  groupBy: AnalyticsGroupBy;
}

export function getAnalyticsPeriodLabel(preset: AnalyticsPeriodPreset): string {
  return (
    ANALYTICS_PERIOD_OPTIONS.find((item) => item.value === preset)?.label ??
    "Last 6 Months"
  );
}

/**
 * Resolves exact Asia/Dhaka date bounds across month/year/leap-year boundaries.
 */
export function resolveAnalyticsReportingPeriod(params: {
  preset?: AnalyticsPeriodPreset;
  dateFrom?: string;
  dateTo?: string;
  referenceDate?: Date;
}): ResolvedReportingPeriod {
  const todayStr = getDhakaTodayDateString(params.referenceDate);
  const [yearStr, monthStr] = todayStr.split("-");
  const currentYear = Number(yearStr);
  const currentMonth = Number(monthStr);

  if (
    params.preset === "custom" &&
    params.dateFrom &&
    params.dateTo &&
    isValidDateString(params.dateFrom) &&
    isValidDateString(params.dateTo) &&
    params.dateFrom <= params.dateTo
  ) {
    const startMs = new Date(`${params.dateFrom}T00:00:00Z`).getTime();
    const endMs = new Date(`${params.dateTo}T00:00:00Z`).getTime();
    const diffDays = Math.round((endMs - startMs) / (24 * 60 * 60 * 1000)) + 1;
    const groupBy: AnalyticsGroupBy =
      diffDays <= 45 ? "day" : diffDays <= 90 ? "week" : "month";

    return {
      preset: "custom",
      label: `${params.dateFrom} to ${params.dateTo}`,
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
      groupBy,
    };
  }

  const preset =
    params.preset && params.preset !== "custom"
      ? params.preset
      : DEFAULT_ANALYTICS_PERIOD;

  switch (preset) {
    case "today":
      return {
        preset,
        label: "Today",
        dateFrom: todayStr,
        dateTo: todayStr,
        groupBy: "day",
      };

    case "last7days":
      return {
        preset,
        label: "Last 7 Days",
        dateFrom: addDaysToDateString(todayStr, -6),
        dateTo: todayStr,
        groupBy: "day",
      };

    case "last30days":
      return {
        preset,
        label: "Last 30 Days",
        dateFrom: addDaysToDateString(todayStr, -29),
        dateTo: todayStr,
        groupBy: "day",
      };

    case "thisMonth":
      return {
        preset,
        label: "This Month",
        dateFrom: formatYmdParts(currentYear, currentMonth, 1),
        dateTo: todayStr,
        groupBy: "day",
      };

    case "previousMonth": {
      const prev = shiftYearMonth(currentYear, currentMonth, -1);
      const lastDay = getDaysInCalendarMonth(prev.year, prev.month);
      return {
        preset,
        label: "Previous Month",
        dateFrom: formatYmdParts(prev.year, prev.month, 1),
        dateTo: formatYmdParts(prev.year, prev.month, lastDay),
        groupBy: "day",
      };
    }

    case "last6months": {
      const startMonth = shiftYearMonth(currentYear, currentMonth, -5);
      return {
        preset,
        label: "Last 6 Months",
        dateFrom: formatYmdParts(startMonth.year, startMonth.month, 1),
        dateTo: todayStr,
        groupBy: "month",
      };
    }

    case "thisYear":
      return {
        preset,
        label: "This Year",
        dateFrom: formatYmdParts(currentYear, 1, 1),
        dateTo: todayStr,
        groupBy: "month",
      };

    case "allTime":
    default:
      return {
        preset: "allTime",
        label: "All Time",
        groupBy: "month",
      };
  }
}

export function toAnalyticsQueryFilters(
  period: ResolvedReportingPeriod
): AnalyticsFilters {
  return {
    ...(period.dateFrom ? { dateFrom: period.dateFrom } : {}),
    ...(period.dateTo ? { dateTo: period.dateTo } : {}),
    groupBy: period.groupBy,
  };
}
