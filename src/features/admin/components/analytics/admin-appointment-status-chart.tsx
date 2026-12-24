"use client";

import * as React from "react";
import { PieChart as PieChartIcon } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import {
  ChartCard,
  ChartContainer,
  ChartEmptyState,
  ChartLegend,
  ChartLoading,
  ChartTooltip,
} from "@/components/dashboard/charts";
import type { AdminAppointmentStatusDistributionItem } from "@/features/admin/types/admin-operations.types";
import { normalizeStatusDistribution } from "@/features/analytics/utils/chart-data.utils";

export interface AppointmentStatusDistributionProps {
  data: readonly AdminAppointmentStatusDistributionItem[] | undefined;
  isLoading?: boolean;
}

export function AppointmentStatusDistribution({
  data,
  isLoading = false,
}: AppointmentStatusDistributionProps) {
  const { slices, total } = React.useMemo(
    () =>
      normalizeStatusDistribution(
        data?.map((d) => ({ status: d.status, count: d.count }))
      ),
    [data]
  );

  const legendItems = React.useMemo(
    () =>
      slices.map((s) => ({
        key: s.status,
        label: s.status,
        value: s.count,
        percentage: s.percentageLabel,
        color: s.color,
      })),
    [slices]
  );

  return (
    <ChartCard
      title="Appointment Status Distribution"
      description="Breakdown of appointment outcomes in the selected period."
      srSummary={
        total > 0
          ? slices
              .map((s) => `${s.status}: ${s.count} (${s.percentageLabel})`)
              .join(", ")
          : "No appointments were recorded during the selected period."
      }
    >
      {isLoading ? (
        <ChartLoading heightClassName="h-[260px]" />
      ) : total === 0 ? (
        <ChartEmptyState
          icon={PieChartIcon}
          title="No appointment statuses"
          message="No appointments were recorded during the selected period."
          heightClassName="min-h-[260px]"
        />
      ) : (
        <div className="space-y-4">
          <ChartContainer
            ariaLabel={`Appointment status donut chart across ${total} total appointments`}
            heightClassName="h-[205px]"
            className="relative"
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius="62%"
                  outerRadius="86%"
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {slices.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    const item = payload?.[0]?.payload as
                      | (typeof slices)[number]
                      | undefined;
                    return (
                      <ChartTooltip
                        active={active}
                        label={item?.status}
                        payload={
                          item
                            ? [
                                {
                                  name: "Appointments",
                                  value: `${item.count} (${item.percentageLabel})`,
                                  color: item.color,
                                },
                              ]
                            : []
                        }
                      />
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-heading text-xl font-bold text-foreground tabular-nums">
                {total}
              </span>
              <span className="text-[11px] text-muted-foreground">Total</span>
            </div>
          </ChartContainer>

          <ChartLegend items={legendItems} />
        </div>
      )}
    </ChartCard>
  );
}
