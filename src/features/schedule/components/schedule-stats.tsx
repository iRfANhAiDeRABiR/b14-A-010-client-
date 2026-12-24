"use client";

import {
  CalendarCheck2,
  CalendarDays,
  Clock,
  Stethoscope,
} from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import type { ScheduleSummary } from "@/features/schedule/types/slot.types";

export interface ScheduleStatsProps {
  summary: ScheduleSummary | null;
  periodLabel: string;
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
}

export function ScheduleStats({
  summary,
  periodLabel,
  isLoading,
  isError,
  onRetry,
}: ScheduleStatsProps) {
  if (isError && !summary) {
    return (
      <DashboardError
        title="Unable to load schedule statistics"
        message="We couldn't retrieve your current slot metrics right now. Please retry."
        onRetry={onRetry}
      />
    );
  }

  return (
    <div
      aria-label="Schedule overview statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <DashboardStatCard
        icon={CalendarDays}
        label="Today's Slots"
        value={isLoading ? "—" : (summary?.todaySlots ?? 0)}
        description="Scheduled for today (Asia/Dhaka)"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={Clock}
        label="Available Slots"
        value={isLoading ? "—" : (summary?.availableSlots ?? 0)}
        description={`Open slots · ${periodLabel}`}
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={CalendarCheck2}
        label="Booked Consultations"
        value={isLoading ? "—" : (summary?.bookedSlots ?? 0)}
        description={`Confirmed · ${periodLabel}`}
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={Stethoscope}
        label="Upcoming Consultations"
        value={isLoading ? "—" : (summary?.upcomingConsultations ?? 0)}
        description="Future confirmed patient visits"
        isLoading={isLoading}
      />
    </div>
  );
}
