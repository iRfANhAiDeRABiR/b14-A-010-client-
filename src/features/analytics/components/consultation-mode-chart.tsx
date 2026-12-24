"use client";

import * as React from "react";
import { Hospital, Video } from "lucide-react";

import { ChartCard, ChartEmptyState } from "@/components/dashboard/charts";
import { ANALYTICS_CHART_COLORS } from "@/constants/analytics";
import type { ConsultationModeDistributionItem } from "@/features/analytics/types/analytics.types";
import { normalizeModeDistribution } from "@/features/analytics/utils/chart-data.utils";

export interface ConsultationModeChartProps {
  data?: readonly ConsultationModeDistributionItem[];
}

export function ConsultationModeChart({ data }: ConsultationModeChartProps) {
  const { slices, total } = React.useMemo(
    () => normalizeModeDistribution(data),
    [data]
  );

  const includedNote =
    data?.find((d) => Boolean(d.includedStatusesLabel))?.includedStatusesLabel ??
    "All scheduled consultations in the reporting period";

  return (
    <ChartCard
      title="Consultation Preferences"
      description={includedNote}
      badge={total > 0 ? `${total} Total` : undefined}
      srSummary={
        total > 0
          ? slices
              .map((s) => `${s.mode}: ${s.count} (${s.percentageLabel})`)
              .join(", ")
          : "No consultation mode distribution available."
      }
    >
      {total === 0 ? (
        <ChartEmptyState
          icon={Video}
          title="Insufficient consultation data"
          message="Online and in-person booking preferences appear once consultations are scheduled."
        />
      ) : (
        <div className="space-y-5 pt-2">
          {slices.map((slice) => {
            const isOnline = slice.mode === "Online";
            const Icon = isOnline ? Video : Hospital;
            const barColor = isOnline
              ? ANALYTICS_CHART_COLORS.modeOnline
              : ANALYTICS_CHART_COLORS.modeInPerson;

            return (
              <div key={slice.mode} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                    <Icon
                      className="size-4 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      {isOnline
                        ? "Online Consultations"
                        : "In-Person Consultations"}
                    </span>
                  </span>

                  <span className="font-medium text-muted-foreground tabular-nums">
                    <strong className="font-semibold text-foreground">
                      {slice.count}
                    </strong>{" "}
                    {slice.count === 1 ? "appointment" : "appointments"} ·{" "}
                    <strong className="font-semibold text-foreground">
                      {slice.percentageLabel}
                    </strong>
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${slice.mode} consultations`}
                  aria-valuenow={Math.round(slice.percentage)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(0, slice.percentage))}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartCard>
  );
}
