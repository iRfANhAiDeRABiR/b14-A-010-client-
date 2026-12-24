"use client";

import * as React from "react";
import { Wallet } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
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
import type { AdminRevenueTrendPoint } from "@/features/admin/types/admin-operations.types";
import { formatCompactBdt } from "@/features/analytics/utils/analytics-format.utils";
import { formatCurrency } from "@/utils/format";

export interface AdminRevenueChartProps {
  data: readonly AdminRevenueTrendPoint[] | undefined;
  totalRevenue: number;
  currency?: string;
  intervalLabel: string;
  periodLabel: string;
  isLoading?: boolean;
}

export function AdminRevenueChart({
  data,
  totalRevenue,
  currency = "BDT",
  intervalLabel,
  periodLabel,
  isLoading = false,
}: AdminRevenueChartProps) {
  const gradientId = React.useId().replace(/:/g, "");

  const series = React.useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    return [...data]
      .sort((a, b) => a.period.localeCompare(b.period))
      .map((item) => ({
        period: item.period,
        axisLabel: item.label || item.period,
        revenue: Number.isFinite(item.revenue) ? item.revenue : 0,
        verifiedPayments: Number.isFinite(item.verifiedPayments)
          ? item.verifiedPayments
          : 0,
      }));
  }, [data]);

  const hasData =
    series.length > 0 && (totalRevenue > 0 || series.some((s) => s.revenue > 0));

  return (
    <ChartCard
      title="Platform Revenue Trend"
      description="Verified paid consultation revenue excluding unpaid, failed, pending, or cancelled payments."
      badge={intervalLabel}
      summaryValue={formatCurrency(totalRevenue, { currency })}
      summaryLabel={`Verified net revenue (${periodLabel})`}
      srSummary={
        hasData
          ? `Platform revenue across ${series.length} ${intervalLabel.toLowerCase()} periods totals ${formatCurrency(totalRevenue, { currency })}.`
          : "No verified revenue is available for this period."
      }
    >
      {isLoading ? (
        <ChartLoading heightClassName="h-[260px]" />
      ) : !hasData ? (
        <ChartEmptyState
          icon={Wallet}
          title="No verified revenue"
          message="No verified revenue is available for this period."
          heightClassName="min-h-[260px]"
        />
      ) : (
        <ChartContainer
          ariaLabel={`Platform verified revenue chart for ${periodLabel}`}
          heightClassName="h-[260px]"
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
                width={58}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val: number) => formatCompactBdt(val)}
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
                                name: "Verified Revenue",
                                value: formatCurrency(pt.revenue, { currency }),
                                color: ANALYTICS_CHART_COLORS.revenuePrimary,
                              },
                              {
                                name: "Verified Payments",
                                value: pt.verifiedPayments,
                                color: ANALYTICS_CHART_COLORS.revenueSecondary,
                              },
                            ]
                          : []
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
                strokeWidth={2.25}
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
