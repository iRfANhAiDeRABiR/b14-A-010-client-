"use client";

import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SCHEDULE_SORT_OPTIONS } from "@/constants/schedule";
import type {
  ScheduleFilters,
  ScheduleSortOption,
  SlotStatus,
} from "@/features/schedule/types/slot.types";
import {
  addDaysToDateString,
  formatDatePartsToString,
  getDaysInMonth,
  getDhakaTodayDateString,
  parseDateStringParts,
} from "@/features/schedule/utils/schedule-date.utils";
import type { ConsultationMode } from "@/types";

export interface ScheduleFiltersBarProps {
  filters: ScheduleFilters;
  hasActiveFilters: boolean;
  onModeChange: (mode: ConsultationMode | undefined) => void;
  onStatusChange: (status: SlotStatus | undefined) => void;
  onSortChange: (sort: ScheduleSortOption) => void;
  onDatePreset: (next: { dateFrom?: string; dateTo?: string }) => void;
  onClearFilters: () => void;
}

export function ScheduleFiltersBar({
  filters,
  hasActiveFilters,
  onModeChange,
  onStatusChange,
  onSortChange,
  onDatePreset,
  onClearFilters,
}: ScheduleFiltersBarProps) {
  const todayStr = getDhakaTodayDateString();
  const tomorrowStr = addDaysToDateString(todayStr, 1);

  const handleQuickDatePreset = (preset: string) => {
    if (preset === "all") {
      onDatePreset({ dateFrom: undefined, dateTo: undefined });
      return;
    }
    if (preset === "today") {
      onDatePreset({ dateFrom: todayStr, dateTo: todayStr });
      return;
    }
    if (preset === "tomorrow") {
      onDatePreset({ dateFrom: tomorrowStr, dateTo: tomorrowStr });
      return;
    }
    if (preset === "week") {
      const parts = parseDateStringParts(todayStr);
      const weekday = new Date(
        Date.UTC(parts.year, parts.month - 1, parts.day)
      ).getUTCDay();
      const sunday = addDaysToDateString(todayStr, -weekday);
      const saturday = addDaysToDateString(sunday, 6);
      onDatePreset({ dateFrom: sunday, dateTo: saturday });
      return;
    }
    if (preset === "month") {
      const parts = parseDateStringParts(todayStr);
      const lastDay = getDaysInMonth(parts.year, parts.month);
      onDatePreset({
        dateFrom: formatDatePartsToString(parts.year, parts.month, 1),
        dateTo: formatDatePartsToString(parts.year, parts.month, lastDay),
      });
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Consultation Mode Filter */}
        <div className="w-40">
          <Select
            value={filters.mode ?? "all"}
            onValueChange={(val) =>
              onModeChange(val === "all" ? undefined : (val as ConsultationMode))
            }
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter by consultation mode"
              className="w-full"
            >
              <SelectValue placeholder="All Modes" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">All Modes</SelectItem>
              <SelectItem value="In-Person">In-Person</SelectItem>
              <SelectItem value="Online">Online</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Slot Status Filter */}
        <div className="w-36">
          <Select
            value={filters.status ?? "all"}
            onValueChange={(val) =>
              onStatusChange(val === "all" ? undefined : (val as SlotStatus))
            }
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter by slot status"
              className="w-full"
            >
              <SelectValue placeholder="All Slots" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">All Slots</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="held">Held</SelectItem>
              <SelectItem value="booked">Booked</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* List View Sorting & Custom Date Presets */}
        {filters.view === "list" ? (
          <>
            <div className="w-44">
              <Select
                value={filters.sort}
                onValueChange={(val) =>
                  onSortChange(val as ScheduleSortOption)
                }
              >
                <SelectTrigger
                  size="sm"
                  aria-label="Sort schedule slots"
                  className="w-full"
                >
                  <SelectValue placeholder="Sort slots" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {SCHEDULE_SORT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-40">
              <Select
                defaultValue="all"
                onValueChange={handleQuickDatePreset}
              >
                <SelectTrigger
                  size="sm"
                  aria-label="Quick date range preset"
                  className="w-full"
                >
                  <SelectValue placeholder="Date Preset" />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="tomorrow">Tomorrow</SelectItem>
                  <SelectItem value="week">Current Week</SelectItem>
                  <SelectItem value="month">Current Month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Label htmlFor="schedule-date-from" className="text-muted-foreground">
                From
              </Label>
              <Input
                id="schedule-date-from"
                type="date"
                value={filters.dateFrom ?? ""}
                onChange={(event) =>
                  onDatePreset({
                    dateFrom: event.target.value || undefined,
                    dateTo: filters.dateTo,
                  })
                }
                className="h-9 w-36 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Label htmlFor="schedule-date-to" className="text-muted-foreground">
                To
              </Label>
              <Input
                id="schedule-date-to"
                type="date"
                value={filters.dateTo ?? ""}
                onChange={(event) =>
                  onDatePreset({
                    dateFrom: filters.dateFrom,
                    dateTo: event.target.value || undefined,
                  })
                }
                className="h-9 w-36 text-xs"
              />
            </div>
          </>
        ) : null}
      </div>

      {hasActiveFilters ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClearFilters}
          className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>Clear Filters</span>
        </Button>
      ) : null}
    </div>
  );
}
