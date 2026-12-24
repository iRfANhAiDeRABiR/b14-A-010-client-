"use client";

import { Activity, CalendarDays, CircleCheck, UserCheck } from "lucide-react";

import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import type { OperatorQueueSummary } from "@/features/consultations/types/consultation.types";
import { formatDhakaShortDate } from "@/features/schedule/utils/schedule-date.utils";

export interface QueueStatsProps {
  summary: OperatorQueueSummary | null;
  selectedDate: string;
  isLoading: boolean;
}

export function QueueStats({
  summary,
  selectedDate,
  isLoading,
}: QueueStatsProps) {
  const dateLabel = formatDhakaShortDate(selectedDate);
  const scheduled = summary?.scheduledCount ?? 0;
  const present = summary?.presentCount ?? 0;
  const inProgress = summary?.inProgressCount ?? 0;
  const completed = summary?.completedCount ?? 0;

  const remainingText =
    typeof summary?.remainingCount === "number"
      ? `${summary.remainingCount} remaining`
      : `For ${dateLabel} (BST)`;

  const absentWaitingParts: string[] = [];
  if (typeof summary?.waitingCount === "number") {
    absentWaitingParts.push(`${summary.waitingCount} waiting`);
  }
  if (typeof summary?.absentCount === "number" && summary.absentCount > 0) {
    absentWaitingParts.push(`${summary.absentCount} absent`);
  }

  return (
    <section
      aria-label={`Queue summary for ${dateLabel}`}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <DashboardStatCard
        icon={CalendarDays}
        label="Scheduled Patients"
        value={isLoading && !summary ? "—" : scheduled}
        description={`${dateLabel} (Asia/Dhaka)`}
        isLoading={isLoading && !summary}
      />

      <DashboardStatCard
        icon={UserCheck}
        label="Present"
        value={isLoading && !summary ? "—" : present}
        description={
          absentWaitingParts.length > 0
            ? absentWaitingParts.join(" · ")
            : "Checked in patients"
        }
        isLoading={isLoading && !summary}
      />

      <DashboardStatCard
        icon={Activity}
        label="In Progress"
        value={isLoading && !summary ? "—" : inProgress}
        description="Active consultations"
        isLoading={isLoading && !summary}
      />

      <DashboardStatCard
        icon={CircleCheck}
        label="Completed"
        value={isLoading && !summary ? "—" : completed}
        description={remainingText}
        isLoading={isLoading && !summary}
      />
    </section>
  );
}
