"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, Search, Stethoscope, X } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { DoctorPagination } from "@/features/doctors/components/doctor-pagination";
import { SavedDoctorsEmptyState } from "@/features/saved-specialists/components/saved-doctors-empty-state";
import { useSavedDoctors } from "@/features/saved-specialists/hooks/use-saved-doctors";

const SAVED_PAGE_SIZE = 12;

export function SavedDoctorsGrid() {
  const { savedDoctors, count, isLoadingList, isError, refetch } =
    useSavedDoctors();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [page, setPage] = React.useState(1);

  const filteredDoctors = React.useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) {
      return savedDoctors;
    }

    return savedDoctors.filter((doctor) => {
      const fields = [
        doctor.fullName,
        doctor.department.name,
        doctor.clinic.name,
        doctor.clinic.city,
        ...doctor.qualifications,
      ];
      return fields.some((field) => field.toLowerCase().includes(needle));
    });
  }, [savedDoctors, searchQuery]);

  const totalPages =
    filteredDoctors.length > 0
      ? Math.ceil(filteredDoctors.length / SAVED_PAGE_SIZE)
      : 0;
  const safePage = totalPages > 0 ? Math.min(page, totalPages) : 1;
  const paginatedDoctors = filteredDoctors.slice(
    (safePage - 1) * SAVED_PAGE_SIZE,
    safePage * SAVED_PAGE_SIZE
  );

  const countLabel =
    count === 1 ? "1 saved specialist" : `${count} saved specialists`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Saved Specialists"
        description="Keep your preferred doctors in one place and quickly access their available appointments."
        badge={
          !isLoadingList && !isError ? (
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            >
              <Heart
                className="size-3.5 fill-current text-destructive"
                aria-hidden="true"
              />
              <span>{countLabel}</span>
            </Badge>
          ) : null
        }
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href={PUBLIC_ROUTES.DOCTORS}>
              <Stethoscope className="size-4" aria-hidden="true" />
              <span>Find More Specialists</span>
            </Link>
          </Button>
        }
      />

      {/* Search within saved specialists */}
      {!isLoadingList && !isError && savedDoctors.length > 0 ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <label htmlFor="saved-doctors-search" className="sr-only">
              Search saved specialists
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="saved-doctors-search"
              type="text"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search saved doctors, specialty, or city"
              className="h-10 pr-9 pl-10"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPage(1);
                }}
                aria-label="Clear saved specialists search"
                className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <p className="text-xs font-medium text-muted-foreground">
            {filteredDoctors.length === savedDoctors.length
              ? `Showing all ${countLabel}`
              : `Showing ${filteredDoctors.length} of ${countLabel}`}
          </p>
        </div>
      ) : null}

      {/* Body States */}
      {isLoadingList ? (
        <div
          aria-label="Loading saved specialists"
          aria-busy="true"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <DoctorCardSkeleton key={`saved-skeleton-${index}`} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load saved specialists"
          message="We couldn't load your saved specialists right now. Please try again."
          onRetry={() => {
            void refetch();
          }}
          retryLabel="Try again"
        />
      ) : savedDoctors.length === 0 ? (
        <SavedDoctorsEmptyState />
      ) : filteredDoctors.length === 0 ? (
        <SavedDoctorsEmptyState
          isFiltered
          onClearSearch={() => {
            setSearchQuery("");
            setPage(1);
          }}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {paginatedDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>

          {totalPages > 1 ? (
            <DoctorPagination
              page={safePage}
              limit={SAVED_PAGE_SIZE}
              total={filteredDoctors.length}
              totalPages={totalPages}
              onPageChange={setPage}
              onLimitChange={() => {}}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
