"use client";

import {
  Banknote,
  CalendarCheck,
  Stethoscope,
  Users,
} from "lucide-react";

import { ADMIN_ROUTES } from "@/constants/routes";
import { AdminStatCard } from "@/features/admin/components/analytics/admin-stat-card";
import type { AdminAnalyticsData } from "@/features/admin/types/admin-operations.types";
import { formatPercentageChange } from "@/features/admin/utils/admin-operations.utils";
import { formatCurrency } from "@/utils/format";

export interface AdminAnalyticsCardsProps {
  analytics: AdminAnalyticsData | null;
  periodLabel: string;
  isLoading: boolean;
  isError: boolean;
}

export function AdminAnalyticsCards({
  analytics,
  periodLabel,
  isLoading,
  isError,
}: AdminAnalyticsCardsProps) {
  const summary = analytics?.summary;
  const currency = summary?.currency ?? "BDT";
  const topSpecialty = analytics?.topSpecialty ?? null;

  const revenueSparkline =
    analytics?.revenueTrend?.map((pt) => ({ value: pt.revenue })) ?? [];

  const revenueComparison = formatPercentageChange(
    summary?.revenueChangePercent,
    "vs previous period"
  );
  const userComparison = formatPercentageChange(
    summary?.userGrowthPercent,
    "new signups"
  );

  const topSpecialtyHref = topSpecialty?.slug
    ? `${ADMIN_ROUTES.BOOKINGS}?department=${encodeURIComponent(topSpecialty.slug)}`
    : ADMIN_ROUTES.DEPARTMENTS;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatCard
        icon={Banknote}
        accent="emerald"
        label="Total Verified Revenue"
        value={
          isError || !summary
            ? "—"
            : formatCurrency(summary.totalRevenue, { currency })
        }
        description={`Verified paid revenue · ${periodLabel}`}
        comparison={revenueComparison}
        sparklineData={revenueSparkline}
        href={`${ADMIN_ROUTES.TRANSACTIONS}?status=Successful`}
        isLoading={isLoading}
      />

      <AdminStatCard
        icon={Users}
        accent="blue"
        label="Total Registered Users"
        value={isError || !summary ? "—" : summary.totalUsers}
        description={`All registered accounts (${summary?.totalDoctors ?? 0} doctors)`}
        comparison={userComparison}
        href={ADMIN_ROUTES.USERS}
        isLoading={isLoading}
      />

      <AdminStatCard
        icon={CalendarCheck}
        accent="teal"
        label="Active Appointments"
        value={isError || !summary ? "—" : summary.activeAppointments}
        description={
          summary?.activeAppointmentsDefinition ||
          "Valid Pending & Confirmed bookings"
        }
        href={ADMIN_ROUTES.BOOKINGS}
        isLoading={isLoading}
      />

      <AdminStatCard
        icon={Stethoscope}
        accent="violet"
        label="Top Specialty"
        value={
          isError || !summary
            ? "—"
            : topSpecialty
              ? topSpecialty.name
              : "No data yet"
        }
        description={
          topSpecialty
            ? `${topSpecialty.appointmentCount} bookings${
                typeof topSpecialty.percentage === "number"
                  ? ` (${topSpecialty.percentage}%)`
                  : ""
              }`
            : `No specialty bookings in ${periodLabel}`
        }
        href={topSpecialtyHref}
        isLoading={isLoading}
        isEmpty={!topSpecialty}
      />
    </div>
  );
}
