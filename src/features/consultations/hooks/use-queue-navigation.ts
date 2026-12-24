"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  DEFAULT_QUEUE_LIMIT,
  DEFAULT_QUEUE_PAGE,
  QUEUE_SEARCH_DEBOUNCE_MS,
} from "@/constants/consultations";
import type { OperatorQueueFilters } from "@/features/consultations/types/consultation.types";
import {
  addDaysToDateString,
  getDhakaTodayDateString,
  isValidDateString,
} from "@/features/schedule/utils/schedule-date.utils";
import type {
  AppointmentStatus,
  AttendanceStatus,
  ConsultationMode,
  ConsultationProgress,
} from "@/types";

/**
 * Coordinates patient queue navigation.
 * Keeps selected calendar date synced to `?date=YYYY-MM-DD` for refresh & Back/Forward,
 * while strictly keeping sensitive patient search terms and clinical filters in
 * ephemeral React state so no patient names/queries leak into URLs or browser history.
 */
export function useQueueNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const todayDhaka = getDhakaTodayDateString();

  const urlDateParam = searchParams.get("date");
  const selectedDate =
    urlDateParam && isValidDateString(urlDateParam) ? urlDateParam : todayDhaka;

  const [rawSearch, setRawSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [progress, setProgress] = React.useState<ConsultationProgress | undefined>(
    undefined
  );
  const [attendance, setAttendance] = React.useState<AttendanceStatus | undefined>(
    undefined
  );
  const [mode, setMode] = React.useState<ConsultationMode | undefined>(undefined);
  const [status, setStatus] = React.useState<
    Extract<AppointmentStatus, "Confirmed" | "Completed" | "Cancelled"> | undefined
  >(undefined);
  const [page, setPage] = React.useState<number>(DEFAULT_QUEUE_PAGE);
  const [limit, setLimit] = React.useState<number>(DEFAULT_QUEUE_LIMIT);

  React.useEffect(() => {
    const trimmed = rawSearch.trim();
    const timer = window.setTimeout(() => {
      setDebouncedSearch((prev) => {
        if (prev !== trimmed) {
          setPage(1);
        }
        return trimmed;
      });
    }, QUEUE_SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [rawSearch]);

  const navigateToDate = React.useCallback(
    (nextDate: string) => {
      if (!isValidDateString(nextDate)) {
        return;
      }
      setPage(1);
      const nextParams = new URLSearchParams(searchParams.toString());
      if (nextDate === todayDhaka) {
        nextParams.delete("date");
      } else {
        nextParams.set("date", nextDate);
      }
      const qs = nextParams.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams, todayDhaka]
  );

  const goToPreviousDay = React.useCallback(() => {
    navigateToDate(addDaysToDateString(selectedDate, -1));
  }, [navigateToDate, selectedDate]);

  const goToNextDay = React.useCallback(() => {
    navigateToDate(addDaysToDateString(selectedDate, 1));
  }, [navigateToDate, selectedDate]);

  const goToToday = React.useCallback(() => {
    navigateToDate(todayDhaka);
  }, [navigateToDate, todayDhaka]);

  const applySearchImmediately = React.useCallback(() => {
    const trimmed = rawSearch.trim();
    setDebouncedSearch(trimmed);
    setPage(1);
  }, [rawSearch]);

  const updateProgressFilter = React.useCallback(
    (value: ConsultationProgress | "all") => {
      setProgress(value === "all" ? undefined : value);
      setPage(1);
    },
    []
  );

  const updateAttendanceFilter = React.useCallback(
    (value: AttendanceStatus | "all") => {
      setAttendance(value === "all" ? undefined : value);
      setPage(1);
    },
    []
  );

  const updateModeFilter = React.useCallback(
    (value: ConsultationMode | "all") => {
      setMode(value === "all" ? undefined : value);
      setPage(1);
    },
    []
  );

  const updateStatusFilter = React.useCallback(
    (
      value:
        | Extract<AppointmentStatus, "Confirmed" | "Completed" | "Cancelled">
        | "all"
    ) => {
      setStatus(value === "all" ? undefined : value);
      setPage(1);
    },
    []
  );

  const updateLimit = React.useCallback((nextLimit: number) => {
    setLimit(nextLimit);
    setPage(1);
  }, []);

  const clearAllFilters = React.useCallback(() => {
    setRawSearch("");
    setDebouncedSearch("");
    setProgress(undefined);
    setAttendance(undefined);
    setMode(undefined);
    setStatus(undefined);
    setPage(1);
  }, []);

  const filters: OperatorQueueFilters = React.useMemo(
    () => ({
      date: selectedDate,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(progress ? { progress } : {}),
      ...(attendance ? { attendance } : {}),
      ...(mode ? { mode } : {}),
      ...(status ? { status } : {}),
      page,
      limit,
    }),
    [attendance, debouncedSearch, limit, mode, page, progress, selectedDate, status]
  );

  const hasActiveFilters = Boolean(
    rawSearch.trim() || progress || attendance || mode || status
  );

  return {
    selectedDate,
    todayDhaka,
    isToday: selectedDate === todayDhaka,
    rawSearch,
    setRawSearch,
    applySearchImmediately,
    progress,
    attendance,
    mode,
    status,
    page,
    limit,
    filters,
    hasActiveFilters,
    navigateToDate,
    goToPreviousDay,
    goToNextDay,
    goToToday,
    updateProgressFilter,
    updateAttendanceFilter,
    updateModeFilter,
    updateStatusFilter,
    setPage,
    updateLimit,
    clearAllFilters,
  };
}
