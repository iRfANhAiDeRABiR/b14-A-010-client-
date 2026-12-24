"use client";

import * as React from "react";
import { RefreshCw, RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ADMIN_TICKET_DATE_PRESETS,
  ADMIN_TICKET_SORT_OPTIONS,
} from "@/constants/admin";
import { createAdminDateRangeSchema } from "@/features/admin/schemas/admin-operations.schema";
import type {
  AdminTicketCanonicalStatus,
  AdminTicketDatePreset,
  AdminTicketSortOption,
} from "@/features/admin/types/admin-operations.types";
import { getDhakaTodayDateString } from "@/features/schedule/utils/schedule-date.utils";
import { cn } from "@/lib/utils";

export interface AdminTicketsFiltersProps {
  searchInput: string;
  status?: AdminTicketCanonicalStatus;
  datePreset: AdminTicketDatePreset;
  startDate?: string;
  endDate?: string;
  sort: AdminTicketSortOption;
  isFetching: boolean;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status?: AdminTicketCanonicalStatus) => void;
  onDatePresetChange: (preset: AdminTicketDatePreset) => void;
  onApplyCustomRange: (startDate: string, endDate: string) => void;
  onSortChange: (sort: AdminTicketSortOption) => void;
  onRefresh: () => void;
  onResetFilters: () => void;
}

export function AdminTicketsFilters({
  searchInput,
  status,
  datePreset,
  startDate,
  endDate,
  sort,
  isFetching,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onDatePresetChange,
  onApplyCustomRange,
  onSortChange,
  onRefresh,
  onResetFilters,
}: AdminTicketsFiltersProps) {
  const todayStr = getDhakaTodayDateString();
  const [manualCustomOpen, setManualCustomOpen] = React.useState(false);
  const showCustom = datePreset === "custom" || manualCustomOpen;
  const [draftStart, setDraftStart] = React.useState(startDate ?? "");
  const [draftEnd, setDraftEnd] = React.useState(endDate ?? "");
  const [dateError, setDateError] = React.useState<string | null>(null);

  const handleCustomSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = createAdminDateRangeSchema(true).safeParse({
      startDate: draftStart,
      endDate: draftEnd,
    });
    if (!parsed.success) {
      setDateError(
        parsed.error.issues[0]?.message ?? "Please select valid start and end dates."
      );
      return;
    }
    setDateError(null);
    onApplyCustomRange(parsed.data.startDate, parsed.data.endDate);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets by ID, name or subject..."
            aria-label="Search support tickets"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by ticket status"
            value={status ?? ""}
            onChange={(e) =>
              onStatusChange(
                (e.target.value || undefined) as
                  | AdminTicketCanonicalStatus
                  | undefined
              )
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Tickets</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            aria-label="Filter tickets by date"
            value={showCustom ? "custom" : datePreset}
            onChange={(e) => {
              const val = e.target.value as AdminTicketDatePreset;
              if (val === "custom") {
                setManualCustomOpen(true);
                return;
              }
              setManualCustomOpen(false);
              setDateError(null);
              onDatePresetChange(val);
            }}
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {ADMIN_TICKET_DATE_PRESETS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort support tickets"
            value={sort}
            onChange={(e) =>
              onSortChange(e.target.value as AdminTicketSortOption)
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {ADMIN_TICKET_SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
          >
            <RefreshCw
              className={cn("mr-1.5 size-3.5", isFetching && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </Button>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setManualCustomOpen(false);
                setDateError(null);
                onResetFilters();
              }}
            >
              <RotateCcw className="mr-1.5 size-3.5" aria-hidden="true" />
              Reset Filters
            </Button>
          ) : null}
        </div>
      </div>

      {showCustom ? (
        <form
          onSubmit={handleCustomSubmit}
          className="flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <div className="space-y-1">
            <Label htmlFor="tkt-custom-start" className="text-xs font-medium">
              Start Date
            </Label>
            <Input
              id="tkt-custom-start"
              type="date"
              value={draftStart}
              max={todayStr}
              onChange={(e) => {
                setDraftStart(e.target.value);
                setDateError(null);
              }}
              className="h-9 w-full text-xs sm:w-40"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="tkt-custom-end" className="text-xs font-medium">
              End Date
            </Label>
            <Input
              id="tkt-custom-end"
              type="date"
              value={draftEnd}
              max={todayStr}
              onChange={(e) => {
                setDraftEnd(e.target.value);
                setDateError(null);
              }}
              className="h-9 w-full text-xs sm:w-40"
            />
          </div>
          <Button type="submit" size="sm" className="h-9 text-xs">
            Apply Dates
          </Button>
          {dateError ? (
            <p role="alert" className="w-full text-xs font-medium text-destructive">
              {dateError}
            </p>
          ) : null}
        </form>
      ) : null}
    </div>
  );
}
