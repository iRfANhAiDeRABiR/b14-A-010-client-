"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { DoctorListSkeleton } from "@/components/doctors/doctor-list-skeleton";
import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { ActiveFilterChips } from "@/features/doctors/components/active-filter-chips";
import { DoctorAiHelpCta } from "@/features/doctors/components/doctor-ai-help-cta";
import { DoctorEmptyState } from "@/features/doctors/components/doctor-empty-state";
import { DoctorFilterSidebar } from "@/features/doctors/components/doctor-filter-sidebar";
import { DoctorPagination } from "@/features/doctors/components/doctor-pagination";
import { DoctorResultsGrid } from "@/features/doctors/components/doctor-results-grid";
import { DoctorResultsList } from "@/features/doctors/components/doctor-results-list";
import { DoctorResultsToolbar } from "@/features/doctors/components/doctor-results-toolbar";
import { DoctorSearchBar } from "@/features/doctors/components/doctor-search-bar";
import { DoctorsPageHeader } from "@/features/doctors/components/doctors-page-header";
import { useDoctorViewMode } from "@/features/doctors/components/doctor-view-toggle";
import { MobileFilterDrawer } from "@/features/doctors/components/mobile-filter-drawer";
import { useDoctorFilters } from "@/features/doctors/hooks/use-doctor-filters";
import { useDoctors } from "@/features/doctors/hooks/use-doctors";
import { ApiClientError } from "@/lib/api";

function resolveCatalogErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.status === 400) {
      return "Some search filters could not be processed. Reset your filters or adjust your selection and try again.";
    }
    if (error.status === 429) {
      return "Too many specialist searches in a short time. Please wait a moment and try again.";
    }
    if (error.isNetworkError || error.status === 0 || error.status >= 500) {
      return "We couldn't load specialists right now. Please try again.";
    }
  }

  return "We couldn't load specialists right now. Please try again.";
}

export function DoctorsCatalog() {
  const resultsAnchorRef = React.useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useDoctorViewMode();

  const {
    filters,
    feeRangeWarning,
    activeChips,
    activeFilterCount,
    sidebarFilterCount,
    updateFilters,
    setSort,
    setPage,
    setLimit,
    removeFilterChip,
    clearAllFilters,
  } = useDoctorFilters();

  const {
    doctors,
    meta,
    isDemoPreview,
    isPending,
    isFetching,
    isError,
    error,
    isShowingPreviousPage,
    refetch,
  } = useDoctors(filters);

  const scrollToResults = React.useCallback(() => {
    const anchor = resultsAnchorRef.current;
    if (!anchor || typeof anchor.scrollIntoView !== "function") {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    anchor.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const handlePageChange = React.useCallback(
    (nextPage: number) => {
      setPage(nextPage);
      scrollToResults();
    },
    [scrollToResults, setPage]
  );

  const handleLimitChange = React.useCallback(
    (nextLimit: number) => {
      setLimit(nextLimit);
      scrollToResults();
    },
    [scrollToResults, setLimit]
  );

  const skeletonCount = Math.min(filters.limit, 6);
  const isOutOfRangePage =
    !isPending &&
    !isError &&
    doctors.length === 0 &&
    meta.total > 0 &&
    filters.page > meta.totalPages;

  return (
    <div className="pb-16 sm:pb-20">
      <DoctorsPageHeader isDemoPreview={isDemoPreview} />

      <Container className="mt-6 space-y-6">
        {/* Search Panel */}
        <DoctorSearchBar
          search={filters.search ?? ""}
          location={filters.location ?? ""}
          onDebouncedSearchChange={(search) =>
            updateFilters({ search }, { resetPage: true, history: "replace" })
          }
          onSubmitSearch={({ search, location }) =>
            updateFilters(
              { search, location },
              { resetPage: true, history: "push" }
            )
          }
          onSelectDepartmentSuggestion={(department) =>
            updateFilters(
              { department, search: undefined },
              { resetPage: true, history: "push" }
            )
          }
          onSelectConditionSuggestion={(condition) =>
            updateFilters(
              { condition, search: undefined },
              { resetPage: true, history: "push" }
            )
          }
          onLocationSelect={(location) =>
            updateFilters({ location }, { resetPage: true, history: "push" })
          }
        />

        {/* Active Filter Chips */}
        <ActiveFilterChips
          chips={activeChips}
          onRemoveChip={removeFilterChip}
          onClearAll={clearAllFilters}
        />

        {/* Main 2-Column Catalog Area */}
        <div
          ref={resultsAnchorRef}
          id="specialist-results-anchor"
          className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start"
        >
          {/* Desktop Sticky Filter Sidebar */}
          <div className="hidden lg:block">
            <DoctorFilterSidebar
              filters={filters}
              activeFilterCount={sidebarFilterCount}
              feeRangeWarning={feeRangeWarning}
              onUpdateFilters={updateFilters}
              onResetAll={clearAllFilters}
            />
          </div>

          {/* Results Column */}
          <section
            aria-label="Medical specialist results"
            className="min-w-0 space-y-5"
          >
            <DoctorResultsToolbar
              page={meta.page}
              limit={meta.limit}
              total={meta.total}
              visibleCount={doctors.length}
              isInitialLoading={isPending}
              isFetching={isFetching}
              isShowingPreviousPage={isShowingPreviousPage}
              sort={filters.sort}
              onSortChange={setSort}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              mobileFilterTrigger={
                <MobileFilterDrawer
                  filters={filters}
                  activeFilterCount={sidebarFilterCount}
                  feeRangeWarning={feeRangeWarning}
                  onApplyDraft={(draft) =>
                    updateFilters(draft, { resetPage: true, history: "push" })
                  }
                  onResetAll={clearAllFilters}
                />
              }
            />

            {isPending ? (
              viewMode === "list" ? (
                <div
                  aria-label="Loading specialists"
                  aria-busy="true"
                  className="flex flex-col gap-4"
                >
                  {Array.from({ length: skeletonCount }).map((_, index) => (
                    <DoctorListSkeleton key={`list-skeleton-${index}`} />
                  ))}
                </div>
              ) : (
                <div
                  aria-label="Loading specialists"
                  aria-busy="true"
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {Array.from({ length: skeletonCount }).map((_, index) => (
                    <DoctorCardSkeleton key={`grid-skeleton-${index}`} />
                  ))}
                </div>
              )
            ) : isError ? (
              <ErrorState
                title="Unable to load specialists"
                message={resolveCatalogErrorMessage(error)}
                onRetry={() => {
                  void refetch();
                }}
                retryLabel="Try again"
                action={
                  activeFilterCount > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={clearAllFilters}
                    >
                      <RotateCcw className="size-4" aria-hidden="true" />
                      <span>Reset Filters</span>
                    </Button>
                  ) : undefined
                }
              />
            ) : doctors.length === 0 ? (
              <DoctorEmptyState
                filters={filters}
                hasActiveFilters={activeFilterCount > 0}
                isOutOfRangePage={isOutOfRangePage}
                totalAvailable={meta.total}
                onClearFilters={clearAllFilters}
                onReturnToFirstPage={() => handlePageChange(1)}
              />
            ) : (
              <>
                {viewMode === "list" ? (
                  <DoctorResultsList
                    doctors={doctors}
                    isUpdatingPage={isShowingPreviousPage}
                  />
                ) : (
                  <DoctorResultsGrid
                    doctors={doctors}
                    isUpdatingPage={isShowingPreviousPage}
                  />
                )}

                <DoctorPagination
                  page={meta.page}
                  limit={meta.limit}
                  total={meta.total}
                  totalPages={meta.totalPages}
                  isUpdating={isShowingPreviousPage}
                  onPageChange={handlePageChange}
                  onLimitChange={handleLimitChange}
                />
              </>
            )}

            <DoctorAiHelpCta />
          </section>
        </div>
      </Container>
    </div>
  );
}
