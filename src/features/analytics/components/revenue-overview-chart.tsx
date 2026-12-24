"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Wallet } from "lucide-react";

import {
  ChartCard,
  ChartContainer,
  ChartEmptyState,
  ChartTooltip,
} from "@/components/dashboard/charts";
import { ANALYTICS_CHART_COLORS } from "@/constants/analytics";
import type { MonthlyRevenuePoint } from "@/features/analytics/types/analytics.types";
import { formatCompactBdt } from "@/features/analytics/utils/analytics-format.utils";
import { normalizeRevenueChartSeries } from "@/features/analytics/utils/chart-data.utils";
import { formatCurrency } from "@/utils";

export interface RevenueOverviewChartProps {
  data: readonly MonthlyRevenuePoint[];
  totalRevenue: number;
  currency?: string;
  groupByLabel?: string;
  periodLabel?: string;
  compact?: boolean;
}

export function RevenueOverviewChart({
  data,
  totalRevenue,
  currency = "BDT",
  groupByLabel = "Monthly",
  periodLabel = "selected period",
  compact = false,
}: RevenueOverviewChartProps) {
  const gradientId = React.useId().replace(/:/g, "");
  const series = React.useMemo(() => normalizeRevenueChartSeries(data), [data]);

  const hasVerifiedRevenue =
    series.length > 0 && (totalRevenue > 0 || series.some((s) => s.revenue > 0));

  const srSummary = hasVerifiedRevenue
    ? `Verified consultation revenue across ${series.length} reporting intervals totals ${formatCurrency(totalRevenue, { currency })}.`
    : "No verified consultation payments recorded in this period.";

  return (
    <ChartCard
      title="Revenue Overview"
      description="Verified paid consultation revenue grouped chronologically by payment timestamp."
      badge={groupByLabel}
      summaryValue={formatCurrency(totalRevenue, { currency })}
      summaryLabel="Verified gross consultation revenue"
      srSummary={srSummary}
    >
      {!hasVerifiedRevenue ? (
        <ChartEmptyState
          icon={Wallet}
          title="No revenue recorded yet"
          message="No verified payments are available for this period."
          heightClassName={compact ? "min-h-[210px]" : "min-h-[260px]"}
        />
      ) : (
        <ChartContainer
          ariaLabel={`Verified consultation revenue chart for ${periodLabel}`}
          heightClassName={compact ? "h-[220px]" : "h-[270px]"}
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart
              data={series}
              margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={ANALYTICS_CHART_COLORS.revenuePrimary}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor={ANALYTICS_CHART_COLORS.revenuePrimary}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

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
                tickLine={false}
                axisLine={false}
                width={58}
                tickFormatter={(val: number) => formatCompactBdt(val)}
                tick={{
                  fill: ANALYTICS_CHART_COLORS.axisTickFill,
                  fontSize: 12,
                }}
              />

              <Tooltip
                cursor={{
                  stroke: ANALYTICS_CHART_COLORS.revenuePrimary,
                  strokeOpacity: 0.35,
                  strokeDasharray: "4 4",
                }}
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
                                name: "Verified Revenue",
                                value: first.revenue,
                                color: ANALYTICS_CHART_COLORS.revenuePrimary,
                                payload: first as unknown as Record<string, unknown>,
                              },
                              {
                                name: "Paid Transactions",
                                value: first.paidTransactions,
                                color: ANALYTICS_CHART_COLORS.revenueSecondary,
                                payload: first as unknown as Record<string, unknown>,
                              },
                            ]
                          : undefined
                      }
                      valueFormatter={(val, seriesName) =>
                        seriesName === "Verified Revenue"
                          ? formatCurrency(Number(val), { currency })
                          : String(val)
                      }
                    />
                  );
                }}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                name="Verified Revenue"
                stroke={ANALYTICS_CHART_COLORS.revenuePrimary}
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      )}
    </ChartCard>
  );
}
