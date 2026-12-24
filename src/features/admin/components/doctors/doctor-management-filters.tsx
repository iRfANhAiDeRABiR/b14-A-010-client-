"use client";

import { RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ADMIN_DOCTOR_SORT_OPTIONS } from "@/constants/admin";
import type {
  AdminDepartment,
  AdminDoctorAccountFilter,
  AdminDoctorSortOption,
  AdminDoctorSummary,
  AdminDoctorTab,
  AdminDoctorVerificationFilter,
} from "@/features/admin/types/admin.types";
import { cn } from "@/lib/utils";

export interface DoctorManagementFiltersProps {
  tab: AdminDoctorTab;
  searchInput: string;
  departmentId?: string;
  verification: AdminDoctorVerificationFilter;
  accountStatus: AdminDoctorAccountFilter;
  sort: AdminDoctorSortOption;
  departments: AdminDepartment[];
  summary?: AdminDoctorSummary;
  onTabChange: (tab: AdminDoctorTab) => void;
  onSearchChange: (value: string) => void;
  onDepartmentChange: (departmentId: string | undefined) => void;
  onVerificationChange: (value: AdminDoctorVerificationFilter) => void;
  onAccountStatusChange: (value: AdminDoctorAccountFilter) => void;
  onSortChange: (value: AdminDoctorSortOption) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const TAB_ITEMS: { value: AdminDoctorTab; label: string }[] = [
  { value: "all", label: "All Applications" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export function DoctorManagementFilters({
  tab,
  searchInput,
  departmentId,
  verification,
  accountStatus,
  sort,
  departments,
  summary,
  onTabChange,
  onSearchChange,
  onDepartmentChange,
  onVerificationChange,
  onAccountStatusChange,
  onSortChange,
  onResetFilters,
  hasActiveFilters,
}: DoctorManagementFiltersProps) {
  const getTabCount = (value: AdminDoctorTab): number | undefined => {
    if (!summary) {
      return undefined;
    }
    switch (value) {
      case "all":
        return summary.totalDoctors;
      case "pending":
        return summary.pendingApplications;
      case "approved":
        return summary.approvedDoctors;
      case "rejected":
        return summary.rejectedApplications;
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      {/* Application Status Tabs */}
      <div
        role="tablist"
        aria-label="Doctor application status filter"
        className="flex flex-wrap gap-1.5 border-b border-border/70 pb-3"
      >
        {TAB_ITEMS.map((item) => {
          const isActive = tab === item.value;
          const count = getTabCount(item.value);

          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(item.value)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span>{item.label}</span>
              {typeof count === "number" ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px]",
                    isActive
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-background text-foreground"
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Search + Select Filters */}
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
            placeholder="Search name, registration no., specialty..."
            aria-label="Search doctors"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by department"
            value={departmentId ?? ""}
            onChange={(e) => onDepartmentChange(e.target.value || undefined)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by verification badge"
            value={verification}
            onChange={(e) =>
              onVerificationChange(
                e.target.value as AdminDoctorVerificationFilter
              )
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Verification</option>
            <option value="verified">Verified Only</option>
            <option value="unverified">Unverified Only</option>
          </select>

          <select
            aria-label="Filter by account status"
            value={accountStatus}
            onChange={(e) =>
              onAccountStatusChange(e.target.value as AdminDoctorAccountFilter)
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Accounts</option>
            <option value="active">Active Accounts</option>
            <option value="suspended">Suspended Accounts</option>
          </select>

          <select
            aria-label="Sort doctors"
            value={sort}
            onChange={(e) =>
              onSortChange(e.target.value as AdminDoctorSortOption)
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {ADMIN_DOCTOR_SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
            >
              <RotateCcw className="mr-1.5 size-3.5" aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
