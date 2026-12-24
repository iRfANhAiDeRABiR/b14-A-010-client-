"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  AppointmentSortOption,
  PatientAppointmentFilters,
} from "@/features/appointments/types/appointment.types";
import type {
  AppointmentStatus,
  ConsultationMode,
  PaymentStatus,
} from "@/types";

export interface AppointmentFiltersProps {
  filters: PatientAppointmentFilters;
  searchValue: string;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: AppointmentStatus | undefined) => void;
  onPaymentStatusChange: (paymentStatus: PaymentStatus | undefined) => void;
  onModeChange: (mode: ConsultationMode | undefined) => void;
  onSortChange: (sort: AppointmentSortOption) => void;
  onDateRangeChange: (next: { dateFrom?: string; dateTo?: string }) => void;
  onResetFilters: () => void;
}

export function AppointmentFilters({
  filters,
  searchValue,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onPaymentStatusChange,
  onModeChange,
  onSortChange,
  onDateRangeChange,
  onResetFilters,
}: AppointmentFiltersProps) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Search Input */}
        <div className="relative md:col-span-5">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search doctor, specialty, or reference..."
            aria-label="Search appointments"
            className="pl-9"
          />
        </div>

        {/* Consultation Mode */}
        <div className="md:col-span-2">
          <Select
            value={filters.mode ?? "all"}
            onValueChange={(value) =>
              onModeChange(
                value === "all" ? undefined : (value as ConsultationMode)
              )
            }
          >
            <SelectTrigger aria-label="Filter by consultation mode" className="w-full">
              <SelectValue placeholder="All modes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Modes</SelectItem>
              <SelectItem value="Online">Online</SelectItem>
              <SelectItem value="In-Person">In-Person</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Payment Status */}
        <div className="md:col-span-2">
          <Select
            value={filters.paymentStatus ?? "all"}
            onValueChange={(value) =>
              onPaymentStatusChange(
                value === "all" ? undefined : (value as PaymentStatus)
              )
            }
          >
            <SelectTrigger aria-label="Filter by payment status" className="w-full">
              <SelectValue placeholder="Payment status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payments</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
              <SelectItem value="Unpaid">Unpaid</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sort */}
        <div className="md:col-span-3">
          <Select
            value={filters.sort}
            onValueChange={(value) => onSortChange(value as AppointmentSortOption)}
          >
            <SelectTrigger aria-label="Sort appointments" className="w-full">
              <SelectValue placeholder="Sort order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="upcoming">Upcoming Schedule</SelectItem>
              <SelectItem value="recent">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Secondary Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-40">
            <Select
              value={filters.status ?? "all"}
              onValueChange={(value) =>
                onStatusChange(
                  value === "all" ? undefined : (value as AppointmentStatus)
                )
              }
            >
              <SelectTrigger
                size="sm"
                aria-label="Filter by appointment status"
                className="w-full"
              >
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="apt-date-from" className="text-muted-foreground">
              From
            </label>
            <Input
              id="apt-date-from"
              type="date"
              value={filters.dateFrom ?? ""}
              onChange={(event) =>
                onDateRangeChange({
                  dateFrom: event.target.value || undefined,
                  dateTo: filters.dateTo,
                })
              }
              className="h-9 w-36 text-xs"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="apt-date-to" className="text-muted-foreground">
              To
            </label>
            <Input
              id="apt-date-to"
              type="date"
              value={filters.dateTo ?? ""}
              onChange={(event) =>
                onDateRangeChange({
                  dateFrom: filters.dateFrom,
                  dateTo: event.target.value || undefined,
                })
              }
              className="h-9 w-36 text-xs"
            />
          </div>
        </div>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
