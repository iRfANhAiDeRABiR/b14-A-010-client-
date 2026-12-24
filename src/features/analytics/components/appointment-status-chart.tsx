"use client";

import * as React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";

import {
  ChartCard,
  ChartContainer,
  ChartEmptyState,
  ChartLegend,
  ChartTooltip,
} from "@/components/dashboard/charts";
import type { AppointmentStatusDistributionItem } from "@/features/analytics/types/analytics.types";
import { normalizeStatusDistribution } from "@/features/analytics/utils/chart-data.utils";

export interface AppointmentStatusChartProps {
  data?: readonly AppointmentStatusDistributionItem[];
  compact?: boolean;
}

export function AppointmentStatusChart({
  data,
  compact = false,
}: AppointmentStatusChartProps) {
  const { slices, total } = React.useMemo(
    () => normalizeStatusDistribution(data),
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
      title="Appointment Status"
      description="Outcome breakdown across scheduled appointments in the selected period."
      srSummary={
        total > 0
          ? slices
              .map((s) => `${s.status}: ${s.count} (${s.percentageLabel})`)
              .join(", ")
          : "No appointments recorded in this period."
      }
    >
      {total === 0 ? (
        <ChartEmptyState
          icon={PieChartIcon}
          title="No appointment statuses yet"
          message="Appointment distribution appears once bookings are recorded."
          heightClassName={compact ? "min-h-[210px]" : "min-h-[260px]"}
        />
      ) : (
        <div className="space-y-4">
          <ChartContainer
            ariaLabel={`Appointment status distribution across ${total} total appointments`}
            heightClassName={compact ? "h-[190px]" : "h-[210px]"}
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
                                  name: "Count",
                                  value: `${item.count} (${item.percentageLabel})`,
                                  color: item.color,
                                },
                              ]
                            : undefined
                        }
                      />
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Centered Total Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
            >
              <span className="font-heading text-2xl font-bold text-foreground tabular-nums">
                {total}
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                Appointments
              </span>
            </div>
          </ChartContainer>

          <ChartLegend items={legendItems} />
        </div>
      )}
    </ChartCard>
  );
}
