"use client";

import { RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ADMIN_USER_SORT_OPTIONS } from "@/constants/admin";
import type { AdminUserSortOption } from "@/features/admin/types/admin.types";
import type { AccountStatus, UserRole } from "@/types";

export interface UserManagementFiltersProps {
  searchInput: string;
  role?: UserRole;
  status?: AccountStatus;
  sort: AdminUserSortOption;
  onSearchChange: (value: string) => void;
  onRoleChange: (value: UserRole | undefined) => void;
  onStatusChange: (value: AccountStatus | undefined) => void;
  onSortChange: (value: AdminUserSortOption) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

export function UserManagementFilters({
  searchInput,
  role,
  status,
  sort,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onSortChange,
  onResetFilters,
  hasActiveFilters,
}: UserManagementFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1 lg:max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by full name or email..."
          aria-label="Search users by name or email"
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <select
          aria-label="Filter by role"
          value={role ?? ""}
          onChange={(e) =>
            onRoleChange(
              (e.target.value || undefined) as UserRole | undefined
            )
          }
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Roles</option>
          <option value="patient">Patient</option>
          <option value="operator">Doctor / Operator</option>
          <option value="admin">Admin</option>
        </select>

        <select
          aria-label="Filter by account status"
          value={status ?? ""}
          onChange={(e) =>
            onStatusChange(
              (e.target.value || undefined) as AccountStatus | undefined
            )
          }
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>

        <select
          aria-label="Sort users"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as AdminUserSortOption)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {ADMIN_USER_SORT_OPTIONS.map((opt) => (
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
            className="text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="mr-1.5 size-3.5" aria-hidden="true" />
            Reset
          </Button>
        ) : null}
      </div>
    </div>
  );
}
