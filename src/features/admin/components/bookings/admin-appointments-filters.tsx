"use client";

import * as React from "react";
import { RefreshCw, RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ADMIN_BOOKING_DATE_PRESETS,
  ADMIN_BOOKING_SORT_OPTIONS,
} from "@/constants/admin";
import { createAdminDateRangeSchema } from "@/features/admin/schemas/admin-operations.schema";
import type {
  AdminBookingDatePreset,
  AdminBookingSortOption,
} from "@/features/admin/types/admin-operations.types";
import type { AdminDepartment } from "@/features/admin/types/admin.types";
import { cn } from "@/lib/utils";
import type { AppointmentStatus, ConsultationMode, PaymentStatus } from "@/types";

export interface AdminAppointmentsFiltersProps {
  searchInput: string;
  status?: AppointmentStatus;
  paymentStatus?: PaymentStatus;
  department?: string;
  consultationType?: ConsultationMode;
  datePreset: AdminBookingDatePreset;
  startDate?: string;
  endDate?: string;
  sort: AdminBookingSortOption;
  departments: AdminDepartment[];
  isFetching: boolean;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status?: AppointmentStatus) => void;
  onPaymentStatusChange: (paymentStatus?: PaymentStatus) => void;
  onDepartmentChange: (department?: string) => void;
  onConsultationTypeChange: (mode?: ConsultationMode) => void;
  onDatePresetChange: (preset: AdminBookingDatePreset) => void;
  onApplyCustomRange: (startDate: string, endDate: string) => void;
  onSortChange: (sort: AdminBookingSortOption) => void;
  onRefresh: () => void;
  onResetFilters: () => void;
}

export function AdminAppointmentsFilters({
  searchInput,
  status,
  paymentStatus,
  department,
  consultationType,
  datePreset,
  startDate,
  endDate,
  sort,
  departments,
  isFetching,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onPaymentStatusChange,
  onDepartmentChange,
  onConsultationTypeChange,
  onDatePresetChange,
  onApplyCustomRange,
  onSortChange,
  onRefresh,
  onResetFilters,
}: AdminAppointmentsFiltersProps) {
  const [manualCustomOpen, setManualCustomOpen] = React.useState(false);
  const showCustom = datePreset === "custom" || manualCustomOpen;
  const [draftStart, setDraftStart] = React.useState(startDate ?? "");
  const [draftEnd, setDraftEnd] = React.useState(endDate ?? "");
  const [dateError, setDateError] = React.useState<string | null>(null);

  const handleCustomSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = createAdminDateRangeSchema(false).safeParse({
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
            placeholder="Search appointments, patients or doctors..."
            aria-label="Search appointments"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by appointment status"
            value={status ?? ""}
            onChange={(e) =>
              onStatusChange(
                (e.target.value || undefined) as AppointmentStatus | undefined
              )
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by payment status"
            value={paymentStatus ?? ""}
            onChange={(e) =>
              onPaymentStatusChange(
                (e.target.value || undefined) as PaymentStatus | undefined
              )
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
          </select>

          <select
            aria-label="Filter by department"
            value={department ?? ""}
            onChange={(e) => onDepartmentChange(e.target.value || undefined)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.slug || dept.id}>
                {dept.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by consultation type"
            value={consultationType ?? ""}
            onChange={(e) =>
              onConsultationTypeChange(
                (e.target.value || undefined) as ConsultationMode | undefined
              )
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Types</option>
            <option value="Online">Online</option>
            <option value="In-Person">In-Person</option>
          </select>

          <select
            aria-label="Filter appointments by date"
            value={showCustom ? "custom" : datePreset}
            onChange={(e) => {
              const val = e.target.value as AdminBookingDatePreset;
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
            {ADMIN_BOOKING_DATE_PRESETS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort appointments"
            value={sort}
            onChange={(e) =>
              onSortChange(e.target.value as AdminBookingSortOption)
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {ADMIN_BOOKING_SORT_OPTIONS.map((opt) => (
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
            <Label htmlFor="apt-custom-start" className="text-xs font-medium">
              From Date
            </Label>
            <Input
              id="apt-custom-start"
              type="date"
              value={draftStart}
              onChange={(e) => {
                setDraftStart(e.target.value);
                setDateError(null);
              }}
              className="h-9 w-full text-xs sm:w-40"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="apt-custom-end" className="text-xs font-medium">
              To Date
            </Label>
            <Input
              id="apt-custom-end"
              type="date"
              value={draftEnd}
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
