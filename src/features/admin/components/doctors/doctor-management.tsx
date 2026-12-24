"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, Clock3, ShieldCheck, Stethoscope } from "lucide-react";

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
import { DoctorManagementFilters } from "@/features/admin/components/doctors/doctor-management-filters";
import { DoctorManagementTable } from "@/features/admin/components/doctors/doctor-management-table";
import { VerifyDoctorDialog } from "@/features/admin/components/doctors/verify-doctor-dialog";
import { AdminEmptyState } from "@/features/admin/components/shared/admin-empty-state";
import { AdminPagination } from "@/features/admin/components/shared/admin-pagination";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";
import { ReactivateUserDialog } from "@/features/admin/components/users/reactivate-user-dialog";
import { SuspendUserDialog } from "@/features/admin/components/users/suspend-user-dialog";
import { useAdminDepartments } from "@/features/admin/hooks/use-admin-departments";
import { useAdminDoctors } from "@/features/admin/hooks/use-admin-doctors";
import type {
  AdminDoctorAccountFilter,
  AdminDoctorFilters,
  AdminDoctorItem,
  AdminDoctorSortOption,
  AdminDoctorTab,
  AdminDoctorVerificationFilter,
  AdminUser,
} from "@/features/admin/types/admin.types";

function parseTab(raw: string | null): AdminDoctorTab {
  if (
    raw === "all" ||
    raw === "pending" ||
    raw === "approved" ||
    raw === "rejected"
  ) {
    return raw;
  }
  return "all";
}

function parseVerification(raw: string | null): AdminDoctorVerificationFilter {
  if (raw === "verified" || raw === "unverified") {
    return raw;
  }
  return "all";
}

function parseAccountStatus(raw: string | null): AdminDoctorAccountFilter {
  if (raw === "active" || raw === "suspended") {
    return raw;
  }
  return "all";
}

function parseSort(raw: string | null): AdminDoctorSortOption {
  if (
    raw === "newest" ||
    raw === "oldest" ||
    raw === "name_asc" ||
    raw === "experience_desc"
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

function toAdminUserTarget(doctor: AdminDoctorItem): AdminUser {
  return {
    id: doctor.userId,
    name: doctor.name,
    email: doctor.email,
    profileImage: doctor.profileImage,
    role: "operator",
    accountStatus: doctor.accountStatus,
    createdAt: doctor.submittedAt,
  };
}

export function DoctorManagement() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters: AdminDoctorFilters = React.useMemo(
    () => ({
      tab: parseTab(searchParams.get("tab")),
      search: searchParams.get("search")?.trim() || undefined,
      departmentId: searchParams.get("departmentId")?.trim() || undefined,
      verification: parseVerification(searchParams.get("verification")),
      accountStatus: parseAccountStatus(searchParams.get("accountStatus")),
      sort: parseSort(searchParams.get("sort")),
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

  const [verifyTarget, setVerifyTarget] =
    React.useState<AdminDoctorItem | null>(null);
  const [suspendTarget, setSuspendTarget] = React.useState<AdminUser | null>(
    null
  );
  const [reactivateTarget, setReactivateTarget] =
    React.useState<AdminUser | null>(null);

  const updateUrlParams = React.useCallback(
    (patch: Partial<AdminDoctorFilters>, resetPage = true) => {
      const next: AdminDoctorFilters = {
        ...filters,
        ...patch,
        page: resetPage ? DEFAULT_ADMIN_PAGE : (patch.page ?? filters.page),
      };

      const params = new URLSearchParams();
      if (next.tab !== "all") {
        params.set("tab", next.tab);
      }
      if (next.search?.trim()) {
        params.set("search", next.search.trim());
      }
      if (next.departmentId?.trim()) {
        params.set("departmentId", next.departmentId.trim());
      }
      if (next.verification !== "all") {
        params.set("verification", next.verification);
      }
      if (next.accountStatus !== "all") {
        params.set("accountStatus", next.accountStatus);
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

  const doctorsQuery = useAdminDoctors(filters);
  const departmentsQuery = useAdminDepartments({
    status: "all",
    sort: "name_asc",
  });

  const summary = doctorsQuery.summary;
  const hasActiveFilters = Boolean(
    filters.tab !== "all" ||
      filters.search ||
      filters.departmentId ||
      filters.verification !== "all" ||
      filters.accountStatus !== "all" ||
      filters.sort !== "newest"
  );

  const handleResetFilters = () => {
    setSearchInput("");
    router.replace(ADMIN_ROUTES.DOCTORS, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Doctor Applications & Verification"
        description="Review medical licenses, approve or reject onboarding applications, and control specialist verification badges."
        badge={
          doctorsQuery.isDemoPreview ? (
            <Badge
              variant="outline"
              className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              Development Preview Data
            </Badge>
          ) : undefined
        }
      />

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={Stethoscope}
          label="Total Specialist Profiles"
          value={summary?.totalDoctors ?? doctorsQuery.meta?.total ?? "—"}
          description="Submitted & active specialists"
          isLoading={doctorsQuery.isPending}
        />
        <DashboardStatCard
          icon={Clock3}
          label="Pending Review"
          value={summary?.pendingApplications ?? "—"}
          description="Applications awaiting decision"
          isLoading={doctorsQuery.isPending}
        />
        <DashboardStatCard
          icon={BadgeCheck}
          label="Approved Specialists"
          value={summary?.approvedDoctors ?? "—"}
          description="Cleared clinical onboarding"
          isLoading={doctorsQuery.isPending}
        />
        <DashboardStatCard
          icon={ShieldCheck}
          label="Verified Badge Holders"
          value={summary?.verifiedDoctors ?? "—"}
          description="Displaying CareSync trust seal"
          isLoading={doctorsQuery.isPending}
        />
      </div>

      <DoctorManagementFilters
        tab={filters.tab}
        searchInput={searchInput}
        departmentId={filters.departmentId}
        verification={filters.verification}
        accountStatus={filters.accountStatus}
        sort={filters.sort}
        departments={departmentsQuery.departments}
        summary={summary}
        onTabChange={(tab) => updateUrlParams({ tab }, true)}
        onSearchChange={setSearchInput}
        onDepartmentChange={(departmentId) =>
          updateUrlParams({ departmentId }, true)
        }
        onVerificationChange={(verification) =>
          updateUrlParams({ verification }, true)
        }
        onAccountStatusChange={(accountStatus) =>
          updateUrlParams({ accountStatus }, true)
        }
        onSortChange={(sort) => updateUrlParams({ sort }, true)}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {doctorsQuery.isPending ? (
        <AdminTableSkeleton rows={6} columns={6} />
      ) : doctorsQuery.isError ? (
        <DashboardError
          title="Unable to load doctor verification queue"
          message={doctorsQuery.error.message}
          onRetry={() => void doctorsQuery.refetch()}
          homeHref={ADMIN_ROUTES.ROOT}
        />
      ) : doctorsQuery.doctors.length === 0 ? (
        <AdminEmptyState
          title="No specialist records match these filters"
          description={
            hasActiveFilters
              ? "Try switching tabs or resetting your search and department filters."
              : "No doctor applications have been submitted yet."
          }
          onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
          <DoctorManagementTable
            doctors={doctorsQuery.doctors}
            onToggleVerification={(doc) => setVerifyTarget(doc)}
            onSuspendAccount={(doc) =>
              setSuspendTarget(toAdminUserTarget(doc))
            }
            onReactivateAccount={(doc) =>
              setReactivateTarget(toAdminUserTarget(doc))
            }
          />
          <AdminPagination
            meta={doctorsQuery.meta}
            itemLabel="specialists"
            onPageChange={(page) => updateUrlParams({ page }, false)}
            onLimitChange={(limit) => updateUrlParams({ limit }, true)}
          />
        </div>
      )}

      <VerifyDoctorDialog
        doctor={verifyTarget}
        onClose={() => setVerifyTarget(null)}
      />

      <SuspendUserDialog
        user={suspendTarget}
        onClose={() => setSuspendTarget(null)}
      />

      <ReactivateUserDialog
        user={reactivateTarget}
        onClose={() => setReactivateTarget(null)}
      />
    </div>
  );
}
