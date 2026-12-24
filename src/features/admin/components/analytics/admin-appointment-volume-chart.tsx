"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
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

import {
  ChartCard,
  ChartContainer,
  ChartEmptyState,
  ChartLoading,
  ChartTooltip,
} from "@/components/dashboard/charts";
import {
  ANALYTICS_CHART_COLORS,
  APPOINTMENT_STATUS_CHART_COLORS,
} from "@/constants/analytics";
import type { AdminAppointmentTrendPoint } from "@/features/admin/types/admin-operations.types";

export interface AdminAppointmentVolumeChartProps {
  data: readonly AdminAppointmentTrendPoint[] | undefined;
  intervalLabel: string;
  periodLabel: string;
  isLoading?: boolean;
}

export function AdminAppointmentVolumeChart({
  data,
  intervalLabel,
  periodLabel,
  isLoading = false,
}: AdminAppointmentVolumeChartProps) {
  const series = React.useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    return [...data]
      .sort((a, b) => a.period.localeCompare(b.period))
      .map((item) => ({
        period: item.period,
        axisLabel: item.label || item.period,
        pending: Number.isFinite(item.pending) ? item.pending : 0,
        confirmed: Number.isFinite(item.confirmed) ? item.confirmed : 0,
        completed: Number.isFinite(item.completed) ? item.completed : 0,
        cancelled: Number.isFinite(item.cancelled) ? item.cancelled : 0,
      }));
  }, [data]);

  const hasData =
    series.length > 0 &&
    series.some(
      (pt) =>
        pt.pending + pt.confirmed + pt.completed + pt.cancelled > 0
    );

  return (
    <ChartCard
      title="Appointment Volume"
      description="Platform bookings grouped by Pending, Confirmed, Completed, and Cancelled status."
      badge={intervalLabel}
      srSummary={
        hasData
          ? `Appointment volume across ${series.length} reporting intervals.`
          : "No appointments were recorded during the selected period."
      }
    >
      {isLoading ? (
        <ChartLoading heightClassName="h-[260px]" />
      ) : !hasData ? (
        <ChartEmptyState
          icon={CalendarDays}
          title="No appointment activity"
          message="No appointments were recorded during the selected period."
          heightClassName="min-h-[260px]"
        />
      ) : (
        <ChartContainer
          ariaLabel={`Appointment booking volume chart for ${periodLabel}`}
          heightClassName="h-[260px]"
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
                content={({ active, payload }) => {
                  const pt = payload?.[0]?.payload as
                    | (typeof series)[number]
                    | undefined;
                  return (
                    <ChartTooltip
                      active={active}
                      label={pt?.axisLabel}
                      payload={
                        pt
                          ? [
                              {
                                name: "Pending",
                                value: pt.pending,
                                color: APPOINTMENT_STATUS_CHART_COLORS.Pending,
                              },
                              {
                                name: "Confirmed",
                                value: pt.confirmed,
                                color: APPOINTMENT_STATUS_CHART_COLORS.Confirmed,
                              },
                              {
                                name: "Completed",
                                value: pt.completed,
                                color: APPOINTMENT_STATUS_CHART_COLORS.Completed,
                              },
                              {
                                name: "Cancelled",
                                value: pt.cancelled,
                                color: APPOINTMENT_STATUS_CHART_COLORS.Cancelled,
                              },
                            ]
                          : []
                      }
                    />
                  );
                }}
              />

              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />

              <Bar
                dataKey="pending"
                name="Pending"
                stackId="apt"
                fill={APPOINTMENT_STATUS_CHART_COLORS.Pending}
                isAnimationActive={false}
              />
              <Bar
                dataKey="confirmed"
                name="Confirmed"
                stackId="apt"
                fill={APPOINTMENT_STATUS_CHART_COLORS.Confirmed}
                isAnimationActive={false}
              />
              <Bar
                dataKey="completed"
                name="Completed"
                stackId="apt"
                fill={APPOINTMENT_STATUS_CHART_COLORS.Completed}
                isAnimationActive={false}
              />
              <Bar
                dataKey="cancelled"
                name="Cancelled"
                stackId="apt"
                fill={APPOINTMENT_STATUS_CHART_COLORS.Cancelled}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      )}
    </ChartCard>
  );
}
