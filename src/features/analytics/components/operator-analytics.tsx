"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { AnalyticsEmptyState } from "@/features/analytics/components/analytics-empty-state";
import { AnalyticsHeader } from "@/features/analytics/components/analytics-header";
import { AnalyticsPeriodFilter } from "@/features/analytics/components/analytics-period-filter";
import { AnalyticsSkeleton } from "@/features/analytics/components/analytics-skeleton";
import { AnalyticsSummaryCards } from "@/features/analytics/components/analytics-summary-cards";
import { AppointmentStatusChart } from "@/features/analytics/components/appointment-status-chart";
import { AppointmentVolumeChart } from "@/features/analytics/components/appointment-volume-chart";
import { ConsultationModeChart } from "@/features/analytics/components/consultation-mode-chart";
import { FinancialPerformanceSummary } from "@/features/analytics/components/financial-performance-summary";
import { MonthlyEarningsTable } from "@/features/analytics/components/monthly-earnings-table";
import { PatientRatingSummary } from "@/features/analytics/components/patient-rating-summary";
import { RecentFeedback } from "@/features/analytics/components/recent-feedback";
import { RevenueOverviewChart } from "@/features/analytics/components/revenue-overview-chart";
import { useAnalyticsExport } from "@/features/analytics/hooks/use-analytics-export";
import { useAnalyticsFilters } from "@/features/analytics/hooks/use-analytics-filters";
import { useOperatorAnalytics } from "@/features/analytics/hooks/use-operator-analytics";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useOperatorProfile } from "@/features/operator/hooks/use-operator-profile";
import { VerificationRestriction } from "@/features/schedule/components/verification-restriction";
import { resolveOperatorScheduleEligibility } from "@/features/schedule/utils/slot-validation";

export function OperatorAnalytics() {
  const { user } = useAuth();
  const {
    operatorProfile,
    isPending: isProfilePending,
    isError: isProfileError,
    refetch: refetchProfile,
  } = useOperatorProfile();

  const {
    resolvedPeriod,
    queryFilters,
    selectPreset,
    applyCustomDateRange,
    resetToDefault,
    isDefaultPeriod,
  } = useAnalyticsFilters();

  const eligibility = React.useMemo(
    () =>
      resolveOperatorScheduleEligibility({
        user,
        profile: operatorProfile,
      }),
    [operatorProfile, user]
  );

  const isEligible = eligibility.canManageSlots;

  const {
    analytics,
    isPending: isAnalyticsPending,
    isFetching: isAnalyticsFetching,
    isError: isAnalyticsError,
    error: analyticsError,
    lastUpdatedAt,
    refetch: refetchAnalytics,
    isDemoPreview,
  } = useOperatorAnalytics({
    filters: queryFilters,
    enabled: !isProfilePending && isEligible,
  });

  const { exportReport, isExporting } = useAnalyticsExport();

  if (isProfilePending) {
    return <AnalyticsSkeleton />;
  }

  if (isProfileError) {
    return (
      <DashboardError
        title="Unable to verify doctor profile"
        message="We couldn't verify your CareSync practitioner credentials to open Analytics & Earnings."
        onRetry={() => {
          void refetchProfile();
        }}
      />
    );
  }

  const groupLabel =
    resolvedPeriod.groupBy === "day"
      ? "Daily"
      : resolvedPeriod.groupBy === "week"
        ? "Weekly"
        : "Monthly";

  const hasAnyAggregateData = Boolean(
    analytics &&
      (analytics.summary.totalAppointments > 0 ||
        analytics.summary.totalRevenue > 0 ||
        analytics.summary.totalReviews > 0 ||
        (analytics.monthlyBreakdown?.length ?? 0) > 0)
  );

  return (
    <div className="space-y-6">
      <AnalyticsHeader
        periodLabel={resolvedPeriod.label}
        lastUpdatedAt={lastUpdatedAt}
        isRefreshing={isAnalyticsFetching}
        isDemoPreview={isDemoPreview}
        canExport={isEligible && hasAnyAggregateData && !isAnalyticsError}
        isExporting={isExporting}
        onRefresh={() => {
          if (!isAnalyticsFetching) {
            void refetchAnalytics();
          }
        }}
        onExport={() =>
          exportReport(analytics, {
            periodLabel: resolvedPeriod.label,
            dateFrom: resolvedPeriod.dateFrom,
            dateTo: resolvedPeriod.dateTo,
          })
        }
      />

      {!isEligible ? (
        <VerificationRestriction eligibility={eligibility} />
      ) : (
        <>
          <AnalyticsPeriodFilter
            period={resolvedPeriod}
            isDefaultPeriod={isDefaultPeriod}
            onSelectPreset={selectPreset}
            onApplyCustomRange={applyCustomDateRange}
            onReset={resetToDefault}
          />

          {/* Preserve previous confirmed numbers if a background/manual refresh fails */}
          {isAnalyticsError && analytics ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning-border bg-warning-subtle/50 px-4 py-3 text-xs text-foreground"
            >
              <span className="inline-flex items-center gap-2">
                <AlertTriangle
                  className="size-4 shrink-0 text-warning"
                  aria-hidden="true"
                />
                <span>
                  We couldn&apos;t refresh your earnings information. Showing
                  the last confirmed aggregate report.
                </span>
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void refetchAnalytics();
                }}
              >
                Retry
              </Button>
            </div>
          ) : null}

          {isAnalyticsPending && !analytics ? (
            <AnalyticsSkeleton />
          ) : isAnalyticsError && !analytics ? (
            <DashboardError
              title="Unable to load your analytics right now"
              message={
                analyticsError?.status === 403
                  ? "Your professional account is not eligible to view analytics."
                  : analyticsError?.status === 400 || analyticsError?.status === 422
                    ? "Please select a valid reporting period."
                    : analyticsError?.message ||
                      "We couldn't load verified consultation and revenue analytics right now."
              }
              onRetry={() => {
                void refetchAnalytics();
              }}
            />
          ) : !analytics ? null : !hasAnyAggregateData ? (
            <AnalyticsEmptyState
              variant={
                resolvedPeriod.preset === "allTime"
                  ? "no_appointments"
                  : "empty_period"
              }
              onResetPeriod={() => selectPreset("allTime")}
            />
          ) : (
            <>
              <AnalyticsSummaryCards
                summary={analytics.summary}
                comparison={analytics.comparison}
                isLoading={false}
              />

              {/* Primary Revenue & Status Row */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-8">
                  <RevenueOverviewChart
                    data={analytics.monthlyRevenue}
                    totalRevenue={analytics.summary.totalRevenue}
                    currency={analytics.summary.currency || "BDT"}
                    groupByLabel={groupLabel}
                    periodLabel={resolvedPeriod.label}
                  />
                </div>
                <div className="min-w-0 lg:col-span-4">
                  <AppointmentStatusChart
                    data={analytics.appointmentStatusDistribution}
                  />
                </div>
              </div>

              {/* Monthly Appointment Volume & Consultation Mode Row */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7">
                  <AppointmentVolumeChart
                    data={analytics.monthlyAppointments}
                    groupByLabel={groupLabel}
                    periodLabel={resolvedPeriod.label}
                  />
                </div>
                <div className="min-w-0 lg:col-span-5">
                  <ConsultationModeChart
                    data={analytics.consultationModeDistribution}
                  />
                </div>
              </div>

              {/* Financial Performance Summary */}
              <FinancialPerformanceSummary
                summary={analytics.summary}
                comparison={analytics.comparison}
              />

              {/* Patient Ratings & Recent Feedback Row */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-5">
                  <PatientRatingSummary
                    averageRating={analytics.summary.averageRating}
                    totalReviews={analytics.summary.totalReviews}
                    distribution={analytics.ratingDistribution}
                  />
                </div>
                <div className="min-w-0 lg:col-span-7">
                  <RecentFeedback feedback={analytics.recentFeedback} />
                </div>
              </div>

              {/* Monthly Financial Breakdown Table (Accessible Data Equivalent) */}
              <MonthlyEarningsTable
                rows={analytics.monthlyBreakdown}
                summary={analytics.summary}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
