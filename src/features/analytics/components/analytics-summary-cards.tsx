"use client";

import { CalendarDays, CircleCheck, Star, Wallet } from "lucide-react";

import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import type {
  AnalyticsPeriodComparison,
  OperatorAnalyticsSummary,
} from "@/features/analytics/types/analytics.types";
import {
  calculateCompletionRate,
  formatNumericPeriodComparison,
  formatRatingPointComparison,
} from "@/features/analytics/utils/analytics-format.utils";
import { formatCurrency } from "@/utils";

export interface AnalyticsSummaryCardsProps {
  summary: OperatorAnalyticsSummary;
  comparison?: AnalyticsPeriodComparison | null;
  isLoading?: boolean;
}

export function AnalyticsSummaryCards({
  summary,
  comparison,
  isLoading = false,
}: AnalyticsSummaryCardsProps) {
  const previousLabel = comparison?.isPartialComparison
    ? "equivalent prior period"
    : comparison?.previousLabel || "previous period";

  const revComparison = comparison?.revenue
    ? formatNumericPeriodComparison({
        current: comparison.revenue.current,
        previous: comparison.revenue.previous,
        previousLabel,
        higherIsPositive: true,
      })
    : null;

  const aptComparison = comparison?.appointments
    ? formatNumericPeriodComparison({
        current: comparison.appointments.current,
        previous: comparison.appointments.previous,
        previousLabel,
        higherIsPositive: true,
      })
    : null;

  const completedComparison = comparison?.completed
    ? formatNumericPeriodComparison({
        current: comparison.completed.current,
        previous: comparison.completed.previous,
        previousLabel,
        higherIsPositive: true,
      })
    : null;

  const ratingComparison = comparison?.averageRating
    ? formatRatingPointComparison({
        current: comparison.averageRating.current,
        previous: comparison.averageRating.previous,
        previousLabel,
      })
    : null;

  const completionRate = calculateCompletionRate(
    summary.completedAppointments,
    summary.totalAppointments
  );

  const hasRatings =
    summary.averageRating !== null &&
    summary.averageRating !== undefined &&
    summary.totalReviews > 0;

  return (
    <section
      aria-label="Practice KPI summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <DashboardStatCard
        icon={Wallet}
        label="Total Revenue"
        value={formatCurrency(summary.totalRevenue, {
          currency: summary.currency || "BDT",
        })}
        comparison={revComparison?.text || undefined}
        description={`Paid consultation revenue (${summary.paidTransactions} verified)`}
        isLoading={isLoading}
      />

      <DashboardStatCard
        icon={CalendarDays}
        label="Total Appointments"
        value={summary.totalAppointments.toLocaleString("en-US")}
        comparison={aptComparison?.text || undefined}
        description={`${summary.upcomingAppointments} upcoming scheduled`}
        isLoading={isLoading}
      />

      <DashboardStatCard
        icon={CircleCheck}
        label="Completed Consultations"
        value={summary.completedAppointments.toLocaleString("en-US")}
        comparison={completedComparison?.text || undefined}
        description={
          completionRate !== null
            ? `${completionRate.toFixed(1)}% completion rate`
            : "No scheduled consultations yet"
        }
        isLoading={isLoading}
      />

      <DashboardStatCard
        icon={Star}
        label="Average Patient Rating"
        value={hasRatings ? `${summary.averageRating!.toFixed(1)} / 5` : "No ratings yet"}
        comparison={hasRatings && ratingComparison?.text ? ratingComparison.text : undefined}
        description={
          hasRatings
            ? `Based on ${summary.totalReviews} ${summary.totalReviews === 1 ? "review" : "reviews"}`
            : "Feedback will appear after patient reviews"
        }
        isLoading={isLoading}
      />
    </section>
  );
}
