"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarDays } from "lucide-react";

import {
  ChartCard,
  ChartContainer,
  ChartEmptyState,
  ChartTooltip,
} from "@/components/dashboard/charts";
import { ANALYTICS_CHART_COLORS } from "@/constants/analytics";
import type { MonthlyAppointmentVolumePoint } from "@/features/analytics/types/analytics.types";
import { normalizeAppointmentVolumeSeries } from "@/features/analytics/utils/chart-data.utils";

export interface AppointmentVolumeChartProps {
  data: readonly MonthlyAppointmentVolumePoint[];
  groupByLabel?: string;
  periodLabel?: string;
}

export function AppointmentVolumeChart({
  data,
  groupByLabel = "Monthly",
  periodLabel = "selected period",
}: AppointmentVolumeChartProps) {
  const series = React.useMemo(
    () => normalizeAppointmentVolumeSeries(data),
    [data]
  );

  const hasData =
    series.length > 0 && series.some((item) => item.totalAppointments > 0);

  return (
    <ChartCard
      title="Monthly Appointments"
      description="Comparison of total appointments, completed visits, and cancellations."
      badge={groupByLabel}
      srSummary={
        hasData
          ? `Appointment volume across ${series.length} reporting periods.`
          : "No appointment volume recorded for this period."
      }
    >
      {!hasData ? (
        <ChartEmptyState
          icon={CalendarDays}
          title="No appointment activity yet"
          message="No scheduled appointments were found during this reporting range."
        />
      ) : (
        <ChartContainer
          ariaLabel={`Appointment volume comparison chart for ${periodLabel}`}
          heightClassName="h-[270px]"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={series}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={ANALYTICS_CHART_COLORS.gridStroke}
              />

              <XAxis
                dataKey="axisLabel"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval="preserveStartEnd"
                minTickGap={18}
                tick={{
                  fill: ANALYTICS_CHART_COLORS.axisTickFill,
                  fontSize: 12,
                }}
              />

              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{
                  fill: ANALYTICS_CHART_COLORS.axisTickFill,
                  fontSize: 12,
                }}
              />

              <Tooltip
                cursor={{ fill: "var(--color-muted)", opacity: 0.35 }}
                content={({ active, payload }) => {
                  const first = payload?.[0]?.payload as
                    | (typeof series)[number]
                    | undefined;
                  return (
                    <ChartTooltip
                      active={active}
                      label={first?.fullLabel}
                      payload={
                        first
                          ? [
                              {
                                name: "Appointments",
                                value: first.totalAppointments,
                                color: ANALYTICS_CHART_COLORS.appointmentsTotal,
                              },
                              {
                                name: "Completed",
                                value: first.completedAppointments,
                                color:
                                  ANALYTICS_CHART_COLORS.appointmentsCompleted,
                              },
                              {
                                name: "Cancelled",
                                value: first.cancelledAppointments,
                                color:
                                  ANALYTICS_CHART_COLORS.appointmentsCancelled,
                              },
                            ]
                          : undefined
                      }
                    />
                  );
                }}
              />

              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              />

              <Bar
                dataKey="totalAppointments"
                name="Appointments"
                fill={ANALYTICS_CHART_COLORS.appointmentsTotal}
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
                isAnimationActive={false}
              />
              <Bar
                dataKey="completedAppointments"
                name="Completed"
                fill={ANALYTICS_CHART_COLORS.appointmentsCompleted}
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
                isAnimationActive={false}
              />
              <Bar
                dataKey="cancelledAppointments"
                name="Cancelled"
                fill={ANALYTICS_CHART_COLORS.appointmentsCancelled}
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      )}
    </ChartCard>
  );
}
