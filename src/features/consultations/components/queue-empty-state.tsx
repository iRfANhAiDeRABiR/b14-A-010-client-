"use client";

import Link from "next/link";
import { CalendarClock, RotateCcw, UsersRound } from "lucide-react";

import { DashboardEmptyState } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { OPERATOR_ROUTES } from "@/constants/routes";

export interface QueueEmptyStateProps {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function QueueEmptyState({
  hasActiveFilters,
  onClearFilters,
}: QueueEmptyStateProps) {
  if (hasActiveFilters) {
    return (
      <DashboardEmptyState
        icon={UsersRound}
        title="No matching patients found"
        description="Try adjusting your search keywords or clearing active status, attendance, and consultation mode filters."
        action={
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onClearFilters}
            className="gap-1.5"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Clear Filters</span>
          </Button>
        }
      />
    );
  }

  return (
    <DashboardEmptyState
      icon={CalendarClock}
      title="No consultations scheduled"
      description="You have no scheduled patients for the selected date."
      action={
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={OPERATOR_ROUTES.SLOTS}>
            <CalendarClock className="size-4" aria-hidden="true" />
            <span>Manage Schedule</span>
          </Link>
        </Button>
      }
    />
  );
}
