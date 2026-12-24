"use client";

import Link from "next/link";
import { CalendarClock, RefreshCw } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OPERATOR_ROUTES } from "@/constants/routes";
import { formatDhakaDateHeading } from "@/features/schedule/utils/schedule-date.utils";

export interface QueueHeaderProps {
  selectedDate: string;
  isRefreshing: boolean;
  isDemoPreview?: boolean;
  onRefresh: () => void;
}

export function QueueHeader({
  selectedDate,
  isRefreshing,
  isDemoPreview = false,
  onRefresh,
}: QueueHeaderProps) {
  return (
    <DashboardPageHeader
      title="My Patients Queue"
      description="Review scheduled patients, manage attendance and complete consultations."
      badge={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="text-xs font-medium">
            {formatDhakaDateHeading(selectedDate)}
          </Badge>
          {isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-xs text-warning"
            >
              Development Preview
            </Badge>
          ) : null}
        </div>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh patient queue"
            className="gap-1.5"
          >
            <RefreshCw
              className={
                isRefreshing ? "size-3.5 animate-spin" : "size-3.5"
              }
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>

          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={OPERATOR_ROUTES.SLOTS}>
              <CalendarClock className="size-4" aria-hidden="true" />
              <span>View Schedule</span>
            </Link>
          </Button>
        </div>
      }
    />
  );
}
