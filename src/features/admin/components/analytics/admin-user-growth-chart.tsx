"use client";

import * as React from "react";
import { Users } from "lucide-react";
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
import { ANALYTICS_CHART_COLORS } from "@/constants/analytics";
import type { AdminUserGrowthPoint } from "@/features/admin/types/admin-operations.types";

export interface AdminUserGrowthChartProps {
  data: readonly AdminUserGrowthPoint[] | null | undefined;
  intervalLabel: string;
  periodLabel: string;
  isLoading?: boolean;
}

export function AdminUserGrowthChart({
  data,
  intervalLabel,
  periodLabel,
  isLoading = false,
}: AdminUserGrowthChartProps) {
  const series = React.useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    return [...data]
      .sort((a, b) => a.period.localeCompare(b.period))
      .map((item) => ({
        period: item.period,
        axisLabel: item.label || item.period,
        newUsers: Number.isFinite(item.newUsers) ? item.newUsers : 0,
        newPatients: Number.isFinite(item.newPatients ?? NaN)
          ? Number(item.newPatients)
          : 0,
        newOperators: Number.isFinite(item.newOperators ?? NaN)
          ? Number(item.newOperators)
          : 0,
      }));
  }, [data]);

  const isUnavailable = data === null || data === undefined;
  const hasRegistrations =
    series.length > 0 && series.some((pt) => pt.newUsers > 0);

  return (
    <ChartCard
      title="New User Registrations"
      description="Newly created accounts (distinct from role upgrades or total lifetime accounts)."
      badge={intervalLabel}
      srSummary={
        hasRegistrations
          ? `New registrations across ${series.length} reporting periods.`
          : "User registration breakdown unavailable for the selected period."
      }
    >
      {isLoading ? (
        <ChartLoading heightClassName="h-[240px]" />
      ) : isUnavailable || !hasRegistrations ? (
        <ChartEmptyState
          icon={Users}
          title={
            isUnavailable
              ? "Registration timeline unavailable"
              : "No new registrations"
          }
          message={
            isUnavailable
              ? "The backend analytics endpoint did not supply optional user registration trends yet."
              : "No new account registrations occurred during the selected period."
          }
          heightClassName="min-h-[240px]"
        />
      ) : (
        <ChartContainer
          ariaLabel={`User registration trend chart for ${periodLabel}`}
          heightClassName="h-[240px]"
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
                                name: "Total New Accounts",
                                value: pt.newUsers,
                                color: ANALYTICS_CHART_COLORS.revenuePrimary,
                              },
                              {
                                name: "New Patients",
                                value: pt.newPatients,
                                color: "#3B82F6",
                              },
                              {
                                name: "New Doctors",
                                value: pt.newOperators,
                                color: "#8B5CF6",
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
                dataKey="newPatients"
                name="Patients"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="newOperators"
                name="Doctors"
                fill="#8B5CF6"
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
