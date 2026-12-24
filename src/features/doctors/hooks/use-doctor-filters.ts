"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  DEFAULT_DOCTOR_PAGE,
  DEFAULT_DOCTOR_SORT,
} from "@/constants/doctor-filters";
import type {
  DoctorFilters,
  DoctorSortOption,
} from "@/features/doctors/types/doctor.types";
import {
  buildActiveFilterChips,
  countActiveDoctorFilters,
  countSidebarDoctorFilters,
  parseDoctorFiltersFromSearchParams,
  serializeDoctorFiltersToQueryString,
  type ActiveFilterChipKey,
} from "@/features/doctors/utils/doctor-query.utils";

export interface UpdateFiltersOptions {
  /** Reset pagination to page 1 (default: true). */
  resetPage?: boolean;
  /** Navigation mode: "push" for explicit actions, "replace" for continuous typing/dragging. */
  history?: "push" | "replace";
}

export function useDoctorFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchParamsString = searchParams.toString();

  const parsed = React.useMemo(
    () =>
      parseDoctorFiltersFromSearchParams(
        new URLSearchParams(searchParamsString)
      ),
    [searchParamsString]
  );

  const { filters, feeRangeWarning } = parsed;

  const commitFilters = React.useCallback(
    (
      nextFilters: DoctorFilters,
      options: { history?: "push" | "replace" } = {}
    ) => {
      const { history = "push" } = options;
      const currentParams = new URLSearchParams(searchParamsString);
      const nextQueryString = serializeDoctorFiltersToQueryString(
        nextFilters,
        currentParams
      );

      if (nextQueryString === searchParamsString) {
        return;
      }

      const nextUrl = nextQueryString
        ? `${pathname}?${nextQueryString}`
        : pathname;

      if (history === "replace") {
        router.replace(nextUrl, { scroll: false });
      } else {
        router.push(nextUrl, { scroll: false });
      }
    },
    [pathname, router, searchParamsString]
  );

  const updateFilters = React.useCallback(
    (
      patch: Partial<DoctorFilters>,
      options: UpdateFiltersOptions = {}
    ) => {
      const { resetPage = true, history = "push" } = options;
      const nextFilters: DoctorFilters = {
        ...filters,
        ...patch,
        page: resetPage
          ? DEFAULT_DOCTOR_PAGE
          : (patch.page ?? filters.page),
      };

      commitFilters(nextFilters, { history });
    },
    [commitFilters, filters]
  );

  const setSort = React.useCallback(
    (sort: DoctorSortOption) => {
      updateFilters({ sort }, { resetPage: true, history: "push" });
    },
    [updateFilters]
  );

  const setPage = React.useCallback(
    (page: number) => {
      const safePage = Math.max(1, Math.floor(page));
      updateFilters({ page: safePage }, { resetPage: false, history: "push" });
    },
    [updateFilters]
  );

  const setLimit = React.useCallback(
    (limit: number) => {
      updateFilters(
        { limit, page: DEFAULT_DOCTOR_PAGE },
        { resetPage: true, history: "push" }
      );
    },
    [updateFilters]
  );

  const removeFilterChip = React.useCallback(
    (key: ActiveFilterChipKey) => {
      switch (key) {
        case "search":
          updateFilters({ search: undefined }, { resetPage: true, history: "push" });
          break;
        case "condition":
          updateFilters({ condition: undefined }, { resetPage: true, history: "push" });
          break;
        case "department":
          updateFilters({ department: undefined }, { resetPage: true, history: "push" });
          break;
        case "location":
          updateFilters({ location: undefined }, { resetPage: true, history: "push" });
          break;
        case "clinicId":
          updateFilters({ clinicId: undefined }, { resetPage: true, history: "push" });
          break;
        case "fee":
          updateFilters(
            { minFee: undefined, maxFee: undefined },
            { resetPage: true, history: "push" }
          );
          break;
        case "mode":
          updateFilters({ mode: undefined }, { resetPage: true, history: "push" });
          break;
        case "minRating":
          updateFilters({ minRating: undefined }, { resetPage: true, history: "push" });
          break;
      }
    },
    [updateFilters]
  );

  const clearAllFilters = React.useCallback(() => {
    commitFilters(
      {
        sort: DEFAULT_DOCTOR_SORT,
        page: DEFAULT_DOCTOR_PAGE,
        limit: filters.limit,
      },
      { history: "push" }
    );
  }, [commitFilters, filters.limit]);

  const activeChips = React.useMemo(
    () => buildActiveFilterChips(filters),
    [filters]
  );

  const activeFilterCount = React.useMemo(
    () => countActiveDoctorFilters(filters),
    [filters]
  );

  const sidebarFilterCount = React.useMemo(
    () => countSidebarDoctorFilters(filters),
    [filters]
  );

  return {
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
  };
}
