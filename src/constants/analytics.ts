import type { AnalyticsPeriodPreset } from "@/features/analytics/types/analytics.types";
import type { AppointmentStatus } from "@/types";

export const DEFAULT_ANALYTICS_PERIOD: AnalyticsPeriodPreset = "last6months";

export const ANALYTICS_PERIOD_OPTIONS: readonly {
  value: AnalyticsPeriodPreset;
  label: string;
}[] = [
  { value: "today", label: "Today" },
  { value: "last7days", label: "Last 7 Days" },
  { value: "last30days", label: "Last 30 Days" },
  { value: "thisMonth", label: "This Month" },
  { value: "previousMonth", label: "Previous Month" },
  { value: "last6months", label: "Last 6 Months" },
  { value: "thisYear", label: "This Year" },
  { value: "allTime", label: "All Time" },
  { value: "custom", label: "Custom Date Range" },
];

export const APPOINTMENT_STATUS_CHART_COLORS: Record<AppointmentStatus, string> = {
  Completed: "#16A34A",
  Confirmed: "#3B82F6",
  Pending: "#F59E0B",
  Cancelled: "#E11D48",
};

export const ANALYTICS_CHART_COLORS = {
  revenuePrimary: "var(--color-primary)",
  revenueSecondary: "var(--color-accent-brand)",
  appointmentsTotal: "var(--color-chart-2)",
  appointmentsCompleted: "#16A34A",
  appointmentsCancelled: "#E11D48",
  modeOnline: "#0F766E",
  modeInPerson: "#3B82F6",
  gridStroke: "var(--color-border)",
  axisTickFill: "var(--color-muted-foreground)",
} as const;

export const ANALYTICS_POLL_STALE_TIME_MS = 60 * 1000;
