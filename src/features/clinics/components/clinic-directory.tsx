"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Building2, ChevronRight, RotateCcw, Stethoscope } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DepartmentCard } from "@/components/departments/department-card";
import { DepartmentCardSkeleton } from "@/components/departments/department-card-skeleton";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ClinicCard } from "@/features/clinics/components/clinic-card";
import { ClinicCardSkeleton } from "@/features/clinics/components/clinic-card-skeleton";
import { ClinicSearch } from "@/features/clinics/components/clinic-search";
import { useClinics } from "@/features/clinics/hooks/use-clinics";
import type { ClinicFilters } from "@/features/clinics/types/clinic.types";
import {
  DEFAULT_CLINIC_LIMIT,
  DEFAULT_CLINIC_PAGE,
  parseClinicFiltersFromSearchParams,
  serializeClinicFiltersToQueryString,
} from "@/features/clinics/utils/clinic.utils";
import { useDepartments } from "@/features/departments/hooks/use-departments";
import { DoctorPagination } from "@/features/doctors/components/doctor-pagination";

export function ClinicDirectory() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsStr = searchParams.toString();

  const filters = React.useMemo(
    () =>
      parseClinicFiltersFromSearchParams(new URLSearchParams(searchParamsStr)),
    [searchParamsStr]
  );

  const hasActiveFilters = Boolean(
    filters.search || filters.location || filters.department || filters.category
  );

  const updateFilters = React.useCallback(
    (
      patch: Partial<ClinicFilters>,
      options: { history?: "push" | "replace" } = {}
    ) => {
      const nextFilters: ClinicFilters = {
        ...filters,
        ...patch,
      };
      const nextQs = serializeClinicFiltersToQueryString(
        nextFilters,
        new URLSearchParams(searchParamsStr)
      );
      if (nextQs === searchParamsStr) {
        return;
      }

      const targetUrl = nextQs ? `${pathname}?${nextQs}` : pathname;
      if (options.history === "replace") {
        router.replace(targetUrl, { scroll: false });
      } else {
        router.push(targetUrl, { scroll: false });
      }
    },
    [filters, pathname, router, searchParamsStr]
  );

  const clearAllFilters = React.useCallback(() => {
    updateFilters(
      {
        search: undefined,
        location: undefined,
        department: undefined,
        category: undefined,
        page: DEFAULT_CLINIC_PAGE,
        limit: DEFAULT_CLINIC_LIMIT,
      },
      { history: "push" }
    );
  }, [updateFilters]);

  const {
    departments,
    isPending: isLoadingDepartments,
    isError: isDepartmentsError,
    refetch: refetchDepartments,
  } = useDepartments();

  const {
    clinics,
    meta,
    isDemoPreview,
    isPending: isLoadingClinics,
    isFetching: isFetchingClinics,
    isError: isClinicsError,
    refetch: refetchClinics,
  } = useClinics(filters);

  return (
    <div className="pb-16 sm:pb-20">
      {/* Compact Editorial Header */}
      <section
        aria-labelledby="clinics-directory-heading"
        className="border-b border-border/70 bg-hero-bg/75 py-8 sm:py-10"
      >
        <Container className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                <li>
                  <Link
                    href={PUBLIC_ROUTES.HOME}
                    className="transition-colors hover:text-foreground"
                  >
                    Home
                  </Link>
                </li>
                <li aria-hidden="true" className="text-muted-foreground/70">
                  <ChevronRight className="size-3.5" />
                </li>
                <li>
                  <span
                    aria-current="page"
                    className="font-medium text-foreground"
                  >
                    Clinics &amp; Departments
                  </span>
                </li>
              </ol>
            </nav>

            {isDemoPreview ? (
              <Badge
                variant="outline"
                className="border-warning-border bg-warning-subtle text-warning"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>

          <div className="max-w-3xl space-y-2">
            <h1
              id="clinics-directory-heading"
              className="font-heading text-[clamp(1.875rem,3.2vw,2.75rem)] leading-[1.15] font-bold tracking-tight text-foreground"
            >
              Explore Clinics &amp; Departments
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Discover medical centers, diagnostic facilities, and clinical
              departments to connect with verified specialists across Bangladesh.
            </p>
          </div>
        </Container>
      </section>

      <Container className="mt-7 space-y-14">
        {/* Search & Filters */}
        <ClinicSearch
          filters={filters}
          onUpdateFilters={updateFilters}
          onClearAll={clearAllFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {/* Medical Departments Directory (reusing shared DepartmentCard & cache) */}
        <section
          aria-labelledby="departments-directory-heading"
          className="space-y-6"
        >
          <SectionHeading
            titleId="departments-directory-heading"
            eyebrow="Clinical Specialties"
            title="Browse Medical Departments"
            description="Select any medical department to view specialists, consultation fees, and open schedules."
            action={
              <Button variant="ghost" asChild>
                <Link href={PUBLIC_ROUTES.DOCTORS}>
                  <span>Browse All Specialists</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />

          {isLoadingDepartments ? (
            <div
              aria-label="Loading medical departments"
              aria-busy="true"
              className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <DepartmentCardSkeleton key={`clinic-dept-skel-${index}`} />
              ))}
            </div>
          ) : isDepartmentsError ? (
            <ErrorState
              title="Unable to load departments"
              message="We couldn't load the medical departments directory right now."
              onRetry={() => {
                void refetchDepartments();
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3">
              {departments.map((department) => (
                <DepartmentCard key={department.id} department={department} />
              ))}
            </div>
          )}
        </section>

        {/* Medical Centers & Clinics Directory */}
        <section
          aria-labelledby="medical-centers-heading"
          className="space-y-6 border-t border-border/70 pt-10"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Partner Facilities
              </p>
              <h2
                id="medical-centers-heading"
                className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Medical Centers &amp; Clinics
              </h2>
            </div>

            {!isLoadingClinics && !isClinicsError ? (
              <p aria-live="polite" className="text-sm font-medium text-muted-foreground">
                {meta.total === 0
                  ? "No clinics found"
                  : meta.total === 1
                    ? "1 medical center"
                    : `${meta.total} medical centers`}
              </p>
            ) : null}
          </div>

          {isLoadingClinics ? (
            <div
              aria-label="Loading medical centers"
              aria-busy="true"
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <ClinicCardSkeleton key={`clinic-skel-${index}`} />
              ))}
            </div>
          ) : isClinicsError ? (
            <ErrorState
              title="Unable to load clinics"
              message="We couldn't load the clinics directory right now. Please try again."
              onRetry={() => {
                void refetchClinics();
              }}
            />
          ) : clinics.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No matching clinics found"
              description="Try adjusting your city, department, facility type, or search query to discover available medical centers."
              action={
                hasActiveFilters ? (
                  <Button type="button" onClick={clearAllFilters}>
                    <RotateCcw className="size-4" aria-hidden="true" />
                    <span>Clear Filters</span>
                  </Button>
                ) : (
                  <Button asChild>
                    <Link href={PUBLIC_ROUTES.DOCTORS}>
                      <Stethoscope className="size-4" aria-hidden="true" />
                      <span>Browse All Specialists</span>
                    </Link>
                  </Button>
                )
              }
            />
          ) : (
            <>
              <div
                aria-busy={isFetchingClinics}
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {clinics.map((clinic, index) => (
                  <ClinicCard
                    key={clinic.id}
                    clinic={clinic}
                    priorityImage={index < 3}
                  />
                ))}
              </div>

              {meta.totalPages > 1 ? (
                <DoctorPagination
                  page={meta.page}
                  limit={meta.limit}
                  total={meta.total}
                  totalPages={meta.totalPages}
                  isUpdating={isFetchingClinics}
                  onPageChange={(nextPage) =>
                    updateFilters({ page: nextPage }, { history: "push" })
                  }
                  onLimitChange={() => {}}
                />
              ) : null}
            </>
          )}
        </section>

        {/* Bottom Discovery CTA */}
        <section className="rounded-2xl border border-primary/20 bg-accent/50 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                Looking for a specific doctor or consultation fee?
              </h2>
              <p className="text-sm text-muted-foreground">
                Search all verified specialists by department, location, rating,
                and consultation mode.
              </p>
            </div>
            <Button asChild className="shrink-0">
              <Link href={PUBLIC_ROUTES.DOCTORS}>
                <span>Find a Specialist</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </section>
      </Container>
    </div>
  );
}
