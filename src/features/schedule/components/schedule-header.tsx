"use client";

import { CalendarPlus, Radio, RefreshCw } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface ScheduleHeaderProps {
  canManageSlots: boolean;
  isFetching?: boolean;
  isDemoPreview?: boolean;
  onRefresh: () => void;
  onOpenCreate: () => void;
}

export function ScheduleHeader({
  canManageSlots,
  isFetching = false,
  isDemoPreview = false,
  onRefresh,
  onOpenCreate,
}: ScheduleHeaderProps) {
  return (
    <DashboardPageHeader
      title="Manage Schedule"
      description="Create consultation slots, organize your availability and manage upcoming appointments."
      badge={
        <div className="flex flex-wrap items-center gap-2">
          {isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-warning"
            >
              Development Preview Data
            </Badge>
          ) : null}

          <Badge
            variant="outline"
            className="gap-1.5 border-primary/25 bg-accent/60 text-primary"
          >
            <Radio
              className={`size-3 ${isFetching ? "animate-pulse" : ""}`}
              aria-hidden="true"
            />
            <span>Live schedule sync</span>
          </Badge>
        </div>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
            className="gap-1.5"
          >
            <RefreshCw
              className={`size-4 ${isFetching ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh Schedule</span>
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={!canManageSlots}
            onClick={onOpenCreate}
            title={
              canManageSlots
                ? "Create a new consultation slot"
                : "Administrator approval required before creating consultation slots"
            }
            className="gap-1.5"
          >
            <CalendarPlus className="size-4" aria-hidden="true" />
            <span>Create New Slot</span>
          </Button>
        </div>
      }
    />
  );
}
