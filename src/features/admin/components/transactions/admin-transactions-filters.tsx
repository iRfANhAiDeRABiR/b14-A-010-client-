"use client";

import * as React from "react";
import { RefreshCw, RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ADMIN_TRANSACTION_DATE_PRESETS,
  ADMIN_TRANSACTION_SORT_OPTIONS,
} from "@/constants/admin";
import {
  adminAmountFilterSchema,
  createAdminDateRangeSchema,
} from "@/features/admin/schemas/admin-operations.schema";
import type {
  AdminTransactionDatePreset,
  AdminTransactionSortOption,
  AdminTransactionStatus,
} from "@/features/admin/types/admin-operations.types";
import { getDhakaTodayDateString } from "@/features/schedule/utils/schedule-date.utils";
import { cn } from "@/lib/utils";

export interface AdminTransactionsFiltersProps {
  searchInput: string;
  status?: AdminTransactionStatus;
  gateway?: string;
  minAmount?: number;
  maxAmount?: number;
  datePreset: AdminTransactionDatePreset;
  startDate?: string;
  endDate?: string;
  sort: AdminTransactionSortOption;
  isFetching: boolean;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status?: AdminTransactionStatus) => void;
  onGatewayChange: (gateway?: string) => void;
  onApplyAmountRange: (minAmount?: number, maxAmount?: number) => void;
  onDatePresetChange: (preset: AdminTransactionDatePreset) => void;
  onApplyCustomRange: (startDate: string, endDate: string) => void;
  onSortChange: (sort: AdminTransactionSortOption) => void;
  onRefresh: () => void;
  onResetFilters: () => void;
}

export function AdminTransactionsFilters({
  searchInput,
  status,
  gateway,
  minAmount,
  maxAmount,
  datePreset,
  startDate,
  endDate,
  sort,
  isFetching,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onGatewayChange,
  onApplyAmountRange,
  onDatePresetChange,
  onApplyCustomRange,
  onSortChange,
  onRefresh,
  onResetFilters,
}: AdminTransactionsFiltersProps) {
  const todayStr = getDhakaTodayDateString();
  const [manualCustomOpen, setManualCustomOpen] = React.useState(false);
  const showCustom = datePreset === "custom" || manualCustomOpen;

  const [draftMin, setDraftMin] = React.useState(
    minAmount !== undefined ? String(minAmount) : ""
  );
  const [draftMax, setDraftMax] = React.useState(
    maxAmount !== undefined ? String(maxAmount) : ""
  );
  const [amountError, setAmountError] = React.useState<string | null>(null);

  const [draftStart, setDraftStart] = React.useState(startDate ?? "");
  const [draftEnd, setDraftEnd] = React.useState(endDate ?? "");
  const [dateError, setDateError] = React.useState<string | null>(null);

  const handleAmountSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = adminAmountFilterSchema.safeParse({
      minAmount: draftMin,
      maxAmount: draftMax,
    });
    if (!parsed.success) {
      setAmountError(
        parsed.error.issues[0]?.message ?? "Please enter valid non-negative amounts."
      );
      return;
    }

    setAmountError(null);
    onApplyAmountRange(
      parsed.data.minAmount !== undefined
        ? Number(parsed.data.minAmount)
        : undefined,
      parsed.data.maxAmount !== undefined
        ? Number(parsed.data.maxAmount)
        : undefined
    );
  };

  const handleCustomSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = createAdminDateRangeSchema(true).safeParse({
      startDate: draftStart,
      endDate: draftEnd,
    });
    if (!parsed.success) {
      setDateError(
        parsed.error.issues[0]?.message ?? "Please enter a valid date range."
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
            placeholder="Search transaction ID or booking reference..."
            aria-label="Search transactions"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by payment status"
            value={status ?? ""}
            onChange={(e) =>
              onStatusChange(
                (e.target.value || undefined) as
                  | AdminTransactionStatus
                  | undefined
              )
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Transactions</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by payment gateway"
            value={gateway ?? ""}
            onChange={(e) => onGatewayChange(e.target.value || undefined)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Gateways</option>
            <option value="SSLCommerz">SSLCommerz</option>
          </select>

          <select
            aria-label="Filter transactions by date"
            value={showCustom ? "custom" : datePreset}
            onChange={(e) => {
              const val = e.target.value as AdminTransactionDatePreset;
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
            {ADMIN_TRANSACTION_DATE_PRESETS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort transactions"
            value={sort}
            onChange={(e) =>
              onSortChange(e.target.value as AdminTransactionSortOption)
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {ADMIN_TRANSACTION_SORT_OPTIONS.map((opt) => (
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
                setDraftMin("");
                setDraftMax("");
                setAmountError(null);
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

      {/* Amount Range Validation Form */}
      <form
        onSubmit={handleAmountSubmit}
        className="flex flex-col gap-2.5 border-t border-border/70 pt-3 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="space-y-1">
          <Label htmlFor="txn-min-amount" className="text-xs font-medium">
            Min Amount (BDT)
          </Label>
          <Input
            id="txn-min-amount"
            type="number"
            min="0"
            step="1"
            value={draftMin}
            onChange={(e) => {
              setDraftMin(e.target.value);
              setAmountError(null);
            }}
            placeholder="0"
            className="h-9 w-full text-xs sm:w-36"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="txn-max-amount" className="text-xs font-medium">
            Max Amount (BDT)
          </Label>
          <Input
            id="txn-max-amount"
            type="number"
            min="0"
            step="1"
            value={draftMax}
            onChange={(e) => {
              setDraftMax(e.target.value);
              setAmountError(null);
            }}
            placeholder="Any"
            className="h-9 w-full text-xs sm:w-36"
          />
        </div>
        <Button type="submit" size="sm" variant="secondary" className="h-9 text-xs">
          Filter Amount
        </Button>

        {amountError ? (
          <p role="alert" className="w-full text-xs font-medium text-destructive">
            {amountError}
          </p>
        ) : null}
      </form>

      {showCustom ? (
        <form
          onSubmit={handleCustomSubmit}
          className="flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <div className="space-y-1">
            <Label htmlFor="txn-custom-start" className="text-xs font-medium">
              Start Date
            </Label>
            <Input
              id="txn-custom-start"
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
            <Label htmlFor="txn-custom-end" className="text-xs font-medium">
              End Date
            </Label>
            <Input
              id="txn-custom-end"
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
