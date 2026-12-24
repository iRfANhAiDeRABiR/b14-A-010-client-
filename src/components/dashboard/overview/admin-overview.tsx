"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { DEFAULT_ADMIN_ANALYTICS_PERIOD } from "@/constants/admin";
import { ADMIN_ROUTES } from "@/constants/routes";
import { AdminAnalyticsCards } from "@/features/admin/components/analytics/admin-analytics-cards";
import { AppointmentStatusDistribution } from "@/features/admin/components/analytics/admin-appointment-status-chart";
import { AdminAppointmentVolumeChart } from "@/features/admin/components/analytics/admin-appointment-volume-chart";
import { AdminDashboardHeader } from "@/features/admin/components/analytics/admin-dashboard-header";
import { AdminOverviewQueues } from "@/features/admin/components/analytics/admin-overview-queues";
import { AdminRevenueChart } from "@/features/admin/components/analytics/admin-revenue-chart";
import { AdminTopSpecialtiesChart } from "@/features/admin/components/analytics/admin-top-specialties-chart";
import { AdminUserGrowthChart } from "@/features/admin/components/analytics/admin-user-growth-chart";
import { useAdminAnalytics } from "@/features/admin/hooks/use-admin-analytics";
import type { AdminAnalyticsPeriodPreset } from "@/features/admin/types/admin-operations.types";
import {
  resolveAdminReportingPeriod,
  toAdminAnalyticsQueryFilters,
} from "@/features/admin/utils/admin-operations.utils";
import type { AnalyticsGroupBy } from "@/features/analytics/types/analytics.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isValidDateString } from "@/features/schedule/utils/schedule-date.utils";

function parsePeriodPreset(raw: string | null): AdminAnalyticsPeriodPreset {
  if (
    raw === "today" ||
    raw === "last7days" ||
    raw === "last30days" ||
    raw === "last3months" ||
    raw === "last6months" ||
    raw === "last12months" ||
    raw === "thisYear" ||
    raw === "allTime" ||
    raw === "custom"
  ) {
    return raw;
  }
  return DEFAULT_ADMIN_ANALYTICS_PERIOD;
}

function parseInterval(raw: string | null): AnalyticsGroupBy | undefined {
  if (raw === "day" || raw === "week" || raw === "month") {
    return raw;
  }
  return undefined;
}

function getIntervalLabel(interval: AnalyticsGroupBy): string {
  switch (interval) {
    case "day":
      return "Daily";
    case "week":
      return "Weekly";
    case "month":
    default:
      return "Monthly";
  }
}

export function AdminOverview() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawPreset = parsePeriodPreset(searchParams.get("period"));
  const rawStart = searchParams.get("startDate") || undefined;
  const rawEnd = searchParams.get("endDate") || undefined;
  const rawInterval = parseInterval(searchParams.get("interval"));

  const period = React.useMemo(
    () =>
      resolveAdminReportingPeriod({
        preset: rawPreset,
        startDate:
          rawStart && isValidDateString(rawStart) ? rawStart : undefined,
        endDate: rawEnd && isValidDateString(rawEnd) ? rawEnd : undefined,
        interval: rawInterval,
      }),
    [rawPreset, rawStart, rawEnd, rawInterval]
  );

  const queryFilters = React.useMemo(
    () => toAdminAnalyticsQueryFilters(period),
    [period]
  );

  const analyticsQuery = useAdminAnalytics(queryFilters);
  const analytics = analyticsQuery.analytics;

  const updateUrlParams = React.useCallback(
    (patch: {
      preset?: AdminAnalyticsPeriodPreset;
      startDate?: string;
      endDate?: string;
      interval?: AnalyticsGroupBy;
    }) => {
      const nextPreset = patch.preset ?? period.preset;
      const params = new URLSearchParams();

      if (nextPreset !== DEFAULT_ADMIN_ANALYTICS_PERIOD) {
        params.set("period", nextPreset);
      }
      if (nextPreset === "custom" && patch.startDate && patch.endDate) {
        params.set("startDate", patch.startDate);
        params.set("endDate", patch.endDate);
      } else if (
        nextPreset === "custom" &&
        rawPreset === "custom" &&
        rawStart &&
        rawEnd
      ) {
        params.set("startDate", rawStart);
        params.set("endDate", rawEnd);
      }
      if (patch.interval) {
        params.set("interval", patch.interval);
      }

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, period.preset, rawEnd, rawPreset, rawStart, router]
  );

  const handleSelectPreset = (preset: AdminAnalyticsPeriodPreset) => {
    updateUrlParams({ preset });
  };

  const handleApplyCustomRange = (startDate: string, endDate: string) => {
    updateUrlParams({
      preset: "custom",
      startDate,
      endDate,
    });
  };

  const handleSelectInterval = (interval: AnalyticsGroupBy) => {
    updateUrlParams({ preset: period.preset, interval });
  };

  const handleResetFilters = () => {
    router.replace(ADMIN_ROUTES.ROOT, { scroll: false });
  };

  const intervalLabel = getIntervalLabel(period.interval);

  return (
    <div className="space-y-6">
      <AdminDashboardHeader
        adminName={user?.name}
        period={period}
        interval={period.interval}
        isFetching={analyticsQuery.isFetching}
        lastUpdatedAt={analyticsQuery.lastUpdatedAt}
        isDemoPreview={analyticsQuery.isDemoPreview}
        onSelectPreset={handleSelectPreset}
        onApplyCustomRange={handleApplyCustomRange}
        onSelectInterval={handleSelectInterval}
        onRefresh={() => void analyticsQuery.refetch()}
        onResetFilters={handleResetFilters}
      />

      {analyticsQuery.isError ? (
        <DashboardError
          title="Unable to load platform analytics"
          message={analyticsQuery.error.message}
          onRetry={() => void analyticsQuery.refetch()}
          homeHref={ADMIN_ROUTES.ROOT}
        />
      ) : (
        <>
          <AdminAnalyticsCards
            analytics={analytics}
            periodLabel={period.label}
            isLoading={analyticsQuery.isPending}
            isError={analyticsQuery.isError}
          />

          {/* Primary Analytics Visualizations */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <AdminRevenueChart
                data={analytics?.revenueTrend}
                totalRevenue={analytics?.summary.totalRevenue ?? 0}
                currency={analytics?.summary.currency ?? "BDT"}
                intervalLabel={intervalLabel}
                periodLabel={period.label}
                isLoading={analyticsQuery.isPending}
              />
            </div>
            <div className="min-w-0">
              <AppointmentStatusDistribution
                data={analytics?.appointmentStatusDistribution}
                isLoading={analyticsQuery.isPending}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="min-w-0">
              <AdminAppointmentVolumeChart
                data={analytics?.appointmentTrend}
                intervalLabel={intervalLabel}
                periodLabel={period.label}
                isLoading={analyticsQuery.isPending}
              />
            </div>
            <div className="min-w-0">
              <AdminTopSpecialtiesChart
                data={analytics?.topSpecialties}
                periodLabel={period.label}
                isLoading={analyticsQuery.isPending}
              />
            </div>
          </div>

          <div className="min-w-0">
            <AdminUserGrowthChart
              data={analytics?.userGrowth}
              intervalLabel={intervalLabel}
              periodLabel={period.label}
              isLoading={analyticsQuery.isPending}
            />
          </div>
        </>
      )}

      {/* Independent Operational Previews & Quick Actions */}
      <AdminOverviewQueues summary={analytics?.summary} />
    </div>
  );
}
