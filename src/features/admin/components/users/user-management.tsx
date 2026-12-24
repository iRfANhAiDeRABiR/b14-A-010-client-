"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Ban, ShieldCheck, Stethoscope, Users } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Badge } from "@/components/ui/badge";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  DEFAULT_ADMIN_LIMIT,
  DEFAULT_ADMIN_PAGE,
} from "@/constants/admin";
import { ADMIN_ROUTES } from "@/constants/routes";
import { AdminEmptyState } from "@/features/admin/components/shared/admin-empty-state";
import { AdminPagination } from "@/features/admin/components/shared/admin-pagination";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";
import { ChangeUserRoleDialog } from "@/features/admin/components/users/change-user-role-dialog";
import { ReactivateUserDialog } from "@/features/admin/components/users/reactivate-user-dialog";
import { SuspendUserDialog } from "@/features/admin/components/users/suspend-user-dialog";
import { UserDetailsDrawer } from "@/features/admin/components/users/user-details-drawer";
import { UserManagementFilters } from "@/features/admin/components/users/user-management-filters";
import { UserManagementTable } from "@/features/admin/components/users/user-management-table";
import { useAdminUsers } from "@/features/admin/hooks/use-admin-users";
import type {
  AdminUser,
  AdminUserFilters,
  AdminUserSortOption,
} from "@/features/admin/types/admin.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import type { AccountStatus, UserRole } from "@/types";

function parseUserRole(raw: string | null): UserRole | undefined {
  if (raw === "patient" || raw === "operator" || raw === "admin") {
    return raw;
  }
  return undefined;
}

function parseAccountStatus(raw: string | null): AccountStatus | undefined {
  if (raw === "active" || raw === "suspended") {
    return raw;
  }
  return undefined;
}

function parseUserSort(raw: string | null): AdminUserSortOption {
  if (
    raw === "newest" ||
    raw === "oldest" ||
    raw === "name_asc" ||
    raw === "name_desc"
  ) {
    return raw;
  }
  return "newest";
}

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function UserManagement() {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters: AdminUserFilters = React.useMemo(
    () => ({
      search: searchParams.get("search")?.trim() || undefined,
      role: parseUserRole(searchParams.get("role")),
      status: parseAccountStatus(searchParams.get("status")),
      sort: parseUserSort(searchParams.get("sort")),
      page: parsePositiveInt(searchParams.get("page"), DEFAULT_ADMIN_PAGE),
      limit: parsePositiveInt(searchParams.get("limit"), DEFAULT_ADMIN_LIMIT),
    }),
    [searchParams]
  );

  const [searchInput, setSearchInput] = React.useState(filters.search ?? "");
  const [prevUrlSearch, setPrevUrlSearch] = React.useState(filters.search);
  if (prevUrlSearch !== filters.search) {
    setPrevUrlSearch(filters.search);
    setSearchInput(filters.search ?? "");
  }
  const [selectedUserId, setSelectedUserId] = React.useState<string | null>(
    null
  );
  const [roleTarget, setRoleTarget] = React.useState<AdminUser | null>(null);
  const [suspendTarget, setSuspendTarget] = React.useState<AdminUser | null>(
    null
  );
  const [reactivateTarget, setReactivateTarget] =
    React.useState<AdminUser | null>(null);

  const updateUrlParams = React.useCallback(
    (patch: Partial<AdminUserFilters>, resetPage = true) => {
      const next: AdminUserFilters = {
        ...filters,
        ...patch,
        page: resetPage ? DEFAULT_ADMIN_PAGE : (patch.page ?? filters.page),
      };

      const params = new URLSearchParams();
      if (next.search?.trim()) {
        params.set("search", next.search.trim());
      }
      if (next.role) {
        params.set("role", next.role);
      }
      if (next.status) {
        params.set("status", next.status);
      }
      if (next.sort !== "newest") {
        params.set("sort", next.sort);
      }
      if (next.page > 1) {
        params.set("page", String(next.page));
      }
      if (next.limit !== DEFAULT_ADMIN_LIMIT) {
        params.set("limit", String(next.limit));
      }

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router]
  );

  React.useEffect(() => {
    const trimmedInput = searchInput.trim() || undefined;
    if (trimmedInput === filters.search) {
      return;
    }

    const handle = window.setTimeout(() => {
      updateUrlParams({ search: trimmedInput }, true);
    }, ADMIN_SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(handle);
  }, [searchInput, filters.search, updateUrlParams]);

  const usersQuery = useAdminUsers(filters);
  const summary = usersQuery.summary;
  const hasActiveFilters = Boolean(
    filters.search || filters.role || filters.status || filters.sort !== "newest"
  );

  const handleResetFilters = () => {
    setSearchInput("");
    router.replace(ADMIN_ROUTES.USERS, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="User Management"
        description="Inspect registered CareSync accounts, manage permission roles, and enforce platform account suspensions."
        badge={
          usersQuery.isDemoPreview ? (
            <Badge
              variant="outline"
              className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              Development Preview Data
            </Badge>
          ) : undefined
        }
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={Users}
          label="Total Registered Users"
          value={summary?.totalUsers ?? usersQuery.meta?.total ?? "—"}
          description="Across all CareSync roles"
          isLoading={usersQuery.isPending}
        />
        <DashboardStatCard
          icon={Stethoscope}
          label="Doctors / Operators"
          value={summary?.operatorCount ?? "—"}
          description="Medical specialist accounts"
          isLoading={usersQuery.isPending}
        />
        <DashboardStatCard
          icon={ShieldCheck}
          label="Administrators"
          value={summary?.adminCount ?? "—"}
          description="Platform governance accounts"
          isLoading={usersQuery.isPending}
        />
        <DashboardStatCard
          icon={Ban}
          label="Suspended Accounts"
          value={summary?.suspendedCount ?? "—"}
          description="Currently blocked from access"
          isLoading={usersQuery.isPending}
        />
      </div>

      <UserManagementFilters
        searchInput={searchInput}
        role={filters.role}
        status={filters.status}
        sort={filters.sort}
        onSearchChange={setSearchInput}
        onRoleChange={(role) => updateUrlParams({ role }, true)}
        onStatusChange={(status) => updateUrlParams({ status }, true)}
        onSortChange={(sort) => updateUrlParams({ sort }, true)}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {usersQuery.isPending ? (
        <AdminTableSkeleton rows={6} columns={5} />
      ) : usersQuery.isError ? (
        <DashboardError
          title="Unable to load registered users"
          message={usersQuery.error.message}
          onRetry={() => void usersQuery.refetch()}
          homeHref={ADMIN_ROUTES.ROOT}
        />
      ) : usersQuery.users.length === 0 ? (
        <AdminEmptyState
          title="No matching users found"
          description={
            hasActiveFilters
              ? "Try broadening your search keywords or resetting the active role and status filters."
              : "No user accounts are registered on the platform yet."
          }
          onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
          <UserManagementTable
            users={usersQuery.users}
            currentAdminId={currentUser?.id}
            onViewDetails={(u) => setSelectedUserId(u.id)}
            onChangeRole={(u) => setRoleTarget(u)}
            onSuspend={(u) => setSuspendTarget(u)}
            onReactivate={(u) => setReactivateTarget(u)}
          />
          <AdminPagination
            meta={usersQuery.meta}
            itemLabel="users"
            onPageChange={(page) => updateUrlParams({ page }, false)}
            onLimitChange={(limit) => updateUrlParams({ limit }, true)}
          />
        </div>
      )}

      <UserDetailsDrawer
        userId={selectedUserId}
        currentAdminId={currentUser?.id}
        onClose={() => setSelectedUserId(null)}
        onOpenRoleDialog={(u) => setRoleTarget(u)}
        onOpenSuspendDialog={(u) => setSuspendTarget(u)}
        onOpenReactivateDialog={(u) => setReactivateTarget(u)}
      />

      <ChangeUserRoleDialog
        user={roleTarget}
        currentAdminId={currentUser?.id}
        onClose={() => setRoleTarget(null)}
      />

      <SuspendUserDialog
        user={suspendTarget}
        currentAdminId={currentUser?.id}
        onClose={() => setSuspendTarget(null)}
      />

      <ReactivateUserDialog
        user={reactivateTarget}
        onClose={() => setReactivateTarget(null)}
      />
    </div>
  );
}
