"use client";

import * as React from "react";
import { CalendarRange } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ANALYTICS_PERIOD_OPTIONS } from "@/constants/analytics";
import { AnalyticsDateRange } from "@/features/analytics/components/analytics-date-range";
import type { AnalyticsPeriodPreset } from "@/features/analytics/types/analytics.types";
import type { ResolvedReportingPeriod } from "@/features/analytics/utils/analytics-period.utils";

export interface AnalyticsPeriodFilterProps {
  period: ResolvedReportingPeriod;
  isDefaultPeriod: boolean;
  onSelectPreset: (preset: AnalyticsPeriodPreset) => void;
  onApplyCustomRange: (dateFrom: string, dateTo: string) => void;
  onReset: () => void;
}

export function AnalyticsPeriodFilter({
  period,
  isDefaultPeriod,
  onSelectPreset,
  onApplyCustomRange,
  onReset,
}: AnalyticsPeriodFilterProps) {
  const [manualCustomOpen, setManualCustomOpen] = React.useState(false);
  const isCustomVisible = period.preset === "custom" || manualCustomOpen;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <CalendarRange className="size-4 text-primary" aria-hidden="true" />
          <span>Reporting Period:</span>
          <span className="font-heading font-semibold text-foreground">
            {period.label}
          </span>
          {period.dateFrom && period.dateTo ? (
            <span className="font-mono text-[11px] text-muted-foreground">
              ({period.dateFrom} → {period.dateTo} · Asia/Dhaka)
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={isCustomVisible ? "custom" : period.preset}
            onValueChange={(value) => {
              const chosen = value as AnalyticsPeriodPreset;
              if (chosen === "custom") {
                setManualCustomOpen(true);
                return;
              }
              setManualCustomOpen(false);
              onSelectPreset(chosen);
            }}
          >
            <SelectTrigger
              aria-label="Select analytics reporting period"
              className="h-9 min-w-[180px] text-xs"
            >
              <SelectValue placeholder="Reporting period" />
            </SelectTrigger>
            <SelectContent>
              {ANALYTICS_PERIOD_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {!isDefaultPeriod ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setManualCustomOpen(false);
                onReset();
              }}
              className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {isCustomVisible ? (
        <AnalyticsDateRange
          key={`${period.dateFrom ?? ""}:${period.dateTo ?? ""}`}
          dateFrom={period.dateFrom}
          dateTo={period.dateTo}
          onApply={(from, to) => {
            setManualCustomOpen(false);
            onApplyCustomRange(from, to);
          }}
          onReset={() => {
            setManualCustomOpen(false);
            onReset();
          }}
        />
      ) : null}
    </div>
  );
}
