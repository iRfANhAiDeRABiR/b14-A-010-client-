"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  Layers,
  PauseCircle,
  PlayCircle,
  Plus,
  RotateCcw,
  Search,
  Stethoscope,
  Trash2,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { DepartmentIcon } from "@/components/departments/department-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ADMIN_DEPARTMENT_SORT_OPTIONS,
  ADMIN_SEARCH_DEBOUNCE_MS,
  resolveDepartmentAccentKey,
  resolveSafeDepartmentIconKey,
} from "@/constants/admin";
import { ADMIN_ROUTES } from "@/constants/routes";
import { DeleteDepartmentDialog } from "@/features/admin/components/departments/delete-department-dialog";
import { DepartmentFormDialog } from "@/features/admin/components/departments/department-form-dialog";
import { DepartmentStatusDialog } from "@/features/admin/components/departments/department-status-dialog";
import { AdminEmptyState } from "@/features/admin/components/shared/admin-empty-state";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";
import { useAdminDepartments } from "@/features/admin/hooks/use-admin-departments";
import type {
  AdminDepartment,
  AdminDepartmentFilters,
  AdminDepartmentSortOption,
  AdminDepartmentStatusFilter,
} from "@/features/admin/types/admin.types";

function parseStatus(raw: string | null): AdminDepartmentStatusFilter {
  if (raw === "active" || raw === "inactive") {
    return raw;
  }
  return "all";
}

function parseSort(raw: string | null): AdminDepartmentSortOption {
  if (raw === "newest") {
    return "newest";
  }
  return "name_asc";
}

export function DepartmentManagement() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters: AdminDepartmentFilters = React.useMemo(
    () => ({
      search: searchParams.get("search")?.trim() || undefined,
      status: parseStatus(searchParams.get("status")),
      sort: parseSort(searchParams.get("sort")),
    }),
    [searchParams]
  );

  const [searchInput, setSearchInput] = React.useState(filters.search ?? "");
  const [prevUrlSearch, setPrevUrlSearch] = React.useState(filters.search);
  if (prevUrlSearch !== filters.search) {
    setPrevUrlSearch(filters.search);
    setSearchInput(filters.search ?? "");
  }

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingDepartment, setEditingDepartment] =
    React.useState<AdminDepartment | null>(null);
  const [statusTarget, setStatusTarget] =
    React.useState<AdminDepartment | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminDepartment | null>(null);

  const updateUrlParams = React.useCallback(
    (patch: Partial<AdminDepartmentFilters>) => {
      const next: AdminDepartmentFilters = {
        ...filters,
        ...patch,
      };
      const params = new URLSearchParams();
      if (next.search?.trim()) {
        params.set("search", next.search.trim());
      }
      if (next.status !== "all") {
        params.set("status", next.status);
      }
      if (next.sort !== "name_asc") {
        params.set("sort", next.sort);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router]
  );

  React.useEffect(() => {
    const trimmed = searchInput.trim() || undefined;
    if (trimmed === filters.search) {
      return;
    }

    const handle = window.setTimeout(() => {
      updateUrlParams({ search: trimmed });
    }, ADMIN_SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(handle);
  }, [searchInput, filters.search, updateUrlParams]);

  const departmentsQuery = useAdminDepartments(filters);
  const summary = departmentsQuery.summary;
  const departments = departmentsQuery.departments;

  const hasActiveFilters = Boolean(
    filters.search || filters.status !== "all" || filters.sort !== "name_asc"
  );

  const handleResetFilters = () => {
    setSearchInput("");
    router.replace(ADMIN_ROUTES.DEPARTMENTS, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Medical Departments"
        description="Create, configure, activate/deactivate, or delete CareSync clinical specialty categories."
        badge={
          departmentsQuery.isDemoPreview ? (
            <Badge
              variant="outline"
              className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              Development Preview Data
            </Badge>
          ) : undefined
        }
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingDepartment(null);
              setFormOpen(true);
            }}
          >
            <Plus className="mr-1.5 size-4" aria-hidden="true" />
            Add Department
          </Button>
        }
      />

      {/* Department KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={Layers}
          label="Total Departments"
          value={summary?.totalDepartments ?? departments.length}
          description="Configured specialty categories"
          isLoading={departmentsQuery.isPending}
        />
        <DashboardStatCard
          icon={CheckCircle2}
          label="Active Departments"
          value={
            summary?.activeDepartments ??
            departments.filter((d) => d.isActive !== false).length
          }
          description="Visible across patient search"
          isLoading={departmentsQuery.isPending}
        />
        <DashboardStatCard
          icon={PauseCircle}
          label="Inactive Departments"
          value={
            summary?.inactiveDepartments ??
            departments.filter((d) => d.isActive === false).length
          }
          description="Hidden from active directory"
          isLoading={departmentsQuery.isPending}
        />
        <DashboardStatCard
          icon={Stethoscope}
          label="Assigned Specialists"
          value={
            summary?.assignedDoctorsCount ??
            departments.reduce((sum, d) => sum + (d.doctorCount ?? 0), 0)
          }
          description="Across all medical departments"
          isLoading={departmentsQuery.isPending}
        />
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search department name or slug..."
            aria-label="Search departments"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by department status"
            value={filters.status}
            onChange={(e) =>
              updateUrlParams({
                status: e.target.value as AdminDepartmentStatusFilter,
              })
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <select
            aria-label="Sort departments"
            value={filters.sort}
            onChange={(e) =>
              updateUrlParams({
                sort: e.target.value as AdminDepartmentSortOption,
              })
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {ADMIN_DEPARTMENT_SORT_OPTIONS.map((opt) => (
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
              onClick={handleResetFilters}
            >
              <RotateCcw className="mr-1.5 size-3.5" aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {departmentsQuery.isPending ? (
        <AdminTableSkeleton rows={5} columns={4} />
      ) : departmentsQuery.isError ? (
        <DashboardError
          title="Unable to load medical departments"
          message={departmentsQuery.error.message}
          onRetry={() => void departmentsQuery.refetch()}
          homeHref={ADMIN_ROUTES.ROOT}
        />
      ) : departments.length === 0 ? (
        <AdminEmptyState
          title="No matching medical departments"
          description={
            hasActiveFilters
              ? "Try adjusting your search or status filter."
              : "Add your first CareSync medical specialty department to get started."
          }
          onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((dept) => {
            const isActive = dept.isActive !== false;
            const iconKey = resolveSafeDepartmentIconKey(dept.icon);
            const accentKey = resolveDepartmentAccentKey(iconKey);

            return (
              <article
                key={dept.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xs transition-colors hover:border-primary/30"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <DepartmentIcon
                        iconKey={iconKey}
                        accentKey={accentKey}
                      />
                      <div>
                        <h3 className="font-heading text-base font-semibold text-foreground">
                          {dept.name}
                        </h3>
                        <p className="font-mono text-xs text-muted-foreground">
                          /{dept.slug}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant="outline"
                      className={
                        isActive
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
                          : "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
                      }
                    >
                      {isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {dept.description}
                  </p>
                </div>

                <div className="space-y-3 border-t border-border/70 pt-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Assigned Specialists</span>
                    <span className="font-semibold text-foreground">
                      {dept.doctorCount ?? 0} doctors
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingDepartment(dept);
                        setFormOpen(true);
                      }}
                    >
                      <Edit3 className="mr-1.5 size-3.5" aria-hidden="true" />
                      Edit
                    </Button>

                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setStatusTarget(dept)}
                    >
                      {isActive ? (
                        <>
                          <PauseCircle
                            className="mr-1.5 size-3.5"
                            aria-hidden="true"
                          />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <PlayCircle
                            className="mr-1.5 size-3.5"
                            aria-hidden="true"
                          />
                          Reactivate
                        </>
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(dept)}
                      className="ml-auto text-destructive hover:bg-destructive-subtle hover:text-destructive"
                    >
                      <Trash2 className="mr-1 size-3.5" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <DepartmentFormDialog
        open={formOpen}
        department={editingDepartment}
        onClose={() => {
          setFormOpen(false);
          setEditingDepartment(null);
        }}
      />

      <DepartmentStatusDialog
        department={statusTarget}
        onClose={() => setStatusTarget(null)}
      />

      <DeleteDepartmentDialog
        department={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
