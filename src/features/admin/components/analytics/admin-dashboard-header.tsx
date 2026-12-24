"use client";

import * as React from "react";
import { CalendarRange, RefreshCw, RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ADMIN_ANALYTICS_PERIOD_OPTIONS,
  DEFAULT_ADMIN_ANALYTICS_PERIOD,
} from "@/constants/admin";
import { createAdminDateRangeSchema } from "@/features/admin/schemas/admin-operations.schema";
import type { AdminAnalyticsPeriodPreset } from "@/features/admin/types/admin-operations.types";
import type { ResolvedAdminReportingPeriod } from "@/features/admin/utils/admin-operations.utils";
import type { AnalyticsGroupBy } from "@/features/analytics/types/analytics.types";
import { getDhakaTodayDateString } from "@/features/schedule/utils/schedule-date.utils";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/format";

export interface AdminDashboardHeaderProps {
  adminName?: string | null;
  period: ResolvedAdminReportingPeriod;
  interval: AnalyticsGroupBy;
  isFetching: boolean;
  lastUpdatedAt?: string | null;
  isDemoPreview?: boolean;
  onSelectPreset: (preset: AdminAnalyticsPeriodPreset) => void;
  onApplyCustomRange: (startDate: string, endDate: string) => void;
  onSelectInterval: (interval: AnalyticsGroupBy) => void;
  onRefresh: () => void;
  onResetFilters: () => void;
}

export function AdminDashboardHeader({
  adminName,
  period,
  interval,
  isFetching,
  lastUpdatedAt,
  isDemoPreview = false,
  onSelectPreset,
  onApplyCustomRange,
  onSelectInterval,
  onRefresh,
  onResetFilters,
}: AdminDashboardHeaderProps) {
  const startId = React.useId();
  const endId = React.useId();
  const todayStr = getDhakaTodayDateString();

  const [manualCustomOpen, setManualCustomOpen] = React.useState(false);
  const isCustomVisible = period.preset === "custom" || manualCustomOpen;

  const [draftStart, setDraftStart] = React.useState(
    period.startDate ?? todayStr
  );
  const [draftEnd, setDraftEnd] = React.useState(period.endDate ?? todayStr);
  const [customError, setCustomError] = React.useState<string | null>(null);

  const greetingName = adminName?.trim() || "Admin";
  const isDefaultPeriod = period.preset === DEFAULT_ADMIN_ANALYTICS_PERIOD;

  const handleCustomSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = createAdminDateRangeSchema(true).safeParse({
      startDate: draftStart,
      endDate: draftEnd,
    });

    if (!parsed.success) {
      setCustomError(
        parsed.error.issues[0]?.message ?? "Please select a valid date range."
      );
      return;
    }

    setCustomError(null);
    onApplyCustomRange(parsed.data.startDate, parsed.data.endDate);
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-4 border-b border-border/80 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-[clamp(1.5rem,2.4vw,1.875rem)] leading-tight font-bold tracking-tight text-foreground">
              Welcome back, {greetingName}
            </h1>
            <Badge
              variant="outline"
              className="rounded-full border-primary/30 bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary"
            >
              Administrator
            </Badge>
            {isDemoPreview ? (
              <Badge
                variant="outline"
                className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Monitor platform performance, financial activity, and healthcare
            operations · {formatDate(todayStr)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lastUpdatedAt ? (
            <span className="text-xs text-muted-foreground">
              Updated {formatDate(lastUpdatedAt, { hour: "numeric", minute: "2-digit" })}
            </span>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
          >
            <RefreshCw
              className={cn("mr-1.5 size-3.5", isFetching && "animate-spin")}
              aria-hidden="true"
            />
            {isFetching ? "Refreshing…" : "Refresh"}
          </Button>
        </div>
      </header>

      {/* Date Range & Interval Controls */}
      <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <CalendarRange className="size-4 text-primary" aria-hidden="true" />
            <span>Reporting Period:</span>
            <span className="font-heading font-semibold text-foreground">
              {period.label}
            </span>
            {period.startDate && period.endDate ? (
              <span className="font-mono text-[11px] text-muted-foreground">
                ({period.startDate} → {period.endDate} · Asia/Dhaka)
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select analytics reporting period"
              value={isCustomVisible ? "custom" : period.preset}
              onChange={(event) => {
                const chosen = event.target.value as AdminAnalyticsPeriodPreset;
                if (chosen === "custom") {
                  setManualCustomOpen(true);
                  return;
                }
                setManualCustomOpen(false);
                setCustomError(null);
                onSelectPreset(chosen);
              }}
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {ADMIN_ANALYTICS_PERIOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Select analytics interval"
              value={interval}
              onChange={(event) =>
                onSelectInterval(event.target.value as AnalyticsGroupBy)
              }
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </select>

            {!isDefaultPeriod || isCustomVisible ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setManualCustomOpen(false);
                  setCustomError(null);
                  onResetFilters();
                }}
              >
                <RotateCcw className="mr-1 size-3.5" aria-hidden="true" />
                Reset
              </Button>
            ) : null}
          </div>
        </div>

        {isCustomVisible ? (
          <form
            onSubmit={handleCustomSubmit}
            className="flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:flex-wrap sm:items-end"
          >
            <div className="space-y-1">
              <Label htmlFor={startId} className="text-xs font-medium">
                Start Date
              </Label>
              <Input
                id={startId}
                type="date"
                value={draftStart}
                max={todayStr}
                onChange={(e) => {
                  setDraftStart(e.target.value);
                  setCustomError(null);
                }}
                className="h-9 w-full text-xs sm:w-40"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor={endId} className="text-xs font-medium">
                End Date
              </Label>
              <Input
                id={endId}
                type="date"
                value={draftEnd}
                max={todayStr}
                onChange={(e) => {
                  setDraftEnd(e.target.value);
                  setCustomError(null);
                }}
                className="h-9 w-full text-xs sm:w-40"
              />
            </div>

            <Button type="submit" size="sm" className="h-9 text-xs">
              Apply Custom Range
            </Button>

            {customError ? (
              <p
                role="alert"
                className="w-full text-xs font-medium text-destructive"
              >
                {customError}
              </p>
            ) : null}
          </form>
        ) : null}
      </div>
    </div>
  );
}
