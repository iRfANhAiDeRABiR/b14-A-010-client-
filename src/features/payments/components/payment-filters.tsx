"use client";

import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaymentDateFilter } from "@/features/payments/components/payment-date-filter";
import { PaymentSearch } from "@/features/payments/components/payment-search";
import type {
  PatientPaymentFilters,
  PaymentDatePreset,
  PaymentGatewayOutcome,
  PaymentSortOption,
} from "@/features/payments/types/payment.types";
import { PAYMENT_SORT_LABELS } from "@/features/payments/utils/payment-format.utils";
import type { PaymentStatus } from "@/types";

export interface PaymentFiltersProps {
  filters: PatientPaymentFilters;
  hasActiveFilters: boolean;
  onSearchCommit: (search: string | undefined) => void;
  onPaymentStatusChange: (status: PaymentStatus | undefined) => void;
  onGatewayStatusChange: (outcome: PaymentGatewayOutcome | undefined) => void;
  onDateFilterChange: (next: {
    datePreset: PaymentDatePreset;
    dateFrom?: string;
    dateTo?: string;
  }) => void;
  onSortChange: (sort: PaymentSortOption) => void;
  onClearFilters: () => void;
}

export function PaymentFilters({
  filters,
  hasActiveFilters,
  onSearchCommit,
  onPaymentStatusChange,
  onGatewayStatusChange,
  onDateFilterChange,
  onSortChange,
  onClearFilters,
}: PaymentFiltersProps) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Search */}
        <div className="md:col-span-5">
          <PaymentSearch
            value={filters.search ?? ""}
            onSearchCommit={onSearchCommit}
          />
        </div>

        {/* Assignment Payment Status Filter */}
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
              <SelectValue placeholder="All Payments" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">All Payments</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
              <SelectItem value="Unpaid">Unpaid</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Gateway Outcome Filter */}
        <div className="md:col-span-2">
          <Select
            value={filters.gatewayStatus ?? "all"}
            onValueChange={(value) =>
              onGatewayStatusChange(
                value === "all" ? undefined : (value as PaymentGatewayOutcome)
              )
            }
          >
            <SelectTrigger aria-label="Filter by gateway outcome" className="w-full">
              <SelectValue placeholder="All Outcomes" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">All Outcomes</SelectItem>
              <SelectItem value="SUCCESS">Successful</SelectItem>
              <SelectItem value="PROCESSING">Processing</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
              <SelectItem value="EXPIRED">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sort */}
        <div className="md:col-span-3">
          <Select
            value={filters.sort}
            onValueChange={(value) => onSortChange(value as PaymentSortOption)}
          >
            <SelectTrigger aria-label="Sort transactions" className="w-full">
              <SelectValue placeholder="Sort transactions" />
            </SelectTrigger>
            <SelectContent position="popper">
              {(Object.keys(PAYMENT_SORT_LABELS) as PaymentSortOption[]).map(
                (key) => (
                  <SelectItem key={key} value={key}>
                    {PAYMENT_SORT_LABELS[key]}
                  </SelectItem>
                )
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Date Range Filter & Clear */}
      <div className="flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 sm:max-w-xl">
          <PaymentDateFilter
            preset={filters.datePreset ?? "all"}
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            onChange={onDateFilterChange}
          />
        </div>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-9 shrink-0 gap-1.5 self-start text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Clear Filters</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
