"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  DEFAULT_SCHEDULE_LIST_LIMIT,
  DEFAULT_SCHEDULE_PAGE,
  SCHEDULE_LIST_PAGE_SIZE_OPTIONS,
  SCHEDULE_VIEW_STORAGE_KEY,
} from "@/constants/schedule";
import type {
  ScheduleFilters,
  ScheduleSortOption,
  ScheduleViewMode,
  SlotStatus,
} from "@/features/schedule/types/slot.types";
import { buildMonthCalendarGrid, getWeekDateRange } from "@/features/schedule/utils/calendar.utils";
import {
  addDaysToDateString,
  formatDatePartsToString,
  formatDhakaDateHeading,
  formatDhakaShortDate,
  formatMonthHeading,
  getDhakaTodayDateString,
  isValidDateString,
  parseDateStringParts,
  shiftMonth,
} from "@/features/schedule/utils/schedule-date.utils";
import type { ConsultationMode } from "@/types";

const VALID_VIEWS: readonly ScheduleViewMode[] = ["month", "week", "day", "list"];
const VALID_MODES: readonly ConsultationMode[] = ["In-Person", "Online"];
const VALID_STATUSES: readonly SlotStatus[] = [
  "available",
  "held",
  "booked",
  "cancelled",
];
const VALID_SORTS: readonly ScheduleSortOption[] = [
  "earliest",
  "latest",
  "fee_asc",
  "fee_desc",
];

function matchOption<T extends string>(
  raw: string | null | undefined,
  allowed: readonly T[]
): T | undefined {
  if (!raw) {
    return undefined;
  }
  const lowered = raw.trim().toLowerCase();
  return allowed.find((item) => item.toLowerCase() === lowered);
}

function subscribeStorageNoop() {
  return () => {};
}

function readStoredScheduleView(): ScheduleViewMode {
  if (typeof window === "undefined") {
    return "month";
  }
  try {
    const saved = window.localStorage.getItem(SCHEDULE_VIEW_STORAGE_KEY);
    return matchOption(saved, VALID_VIEWS) ?? "month";
  } catch {
    return "month";
  }
}

function getServerStoredView(): ScheduleViewMode {
  return "month";
}

export function serializeScheduleFiltersToQuery(
  filters: ScheduleFilters
): string {
  const params = new URLSearchParams();

  params.set("view", filters.view);
  params.set("date", filters.date);

  if (filters.dateFrom) {
    params.set("dateFrom", filters.dateFrom);
  }
  if (filters.dateTo) {
    params.set("dateTo", filters.dateTo);
  }
  if (filters.mode) {
    params.set("mode", filters.mode);
  }
  if (filters.status) {
    params.set("status", filters.status);
  }
  if (filters.sort !== "earliest") {
    params.set("sort", filters.sort);
  }
  if (filters.view === "list" && filters.page > DEFAULT_SCHEDULE_PAGE) {
    params.set("page", String(filters.page));
  }
  if (filters.view === "list" && filters.limit !== DEFAULT_SCHEDULE_LIST_LIMIT) {
    params.set("limit", String(filters.limit));
  }

  return params.toString();
}

export function computeVisibleScheduleRange(filters: ScheduleFilters): {
  dateFrom?: string;
  dateTo?: string;
  periodHeading: string;
} {
  if (filters.view === "month") {
    const grid = buildMonthCalendarGrid(filters.date);
    return {
      dateFrom: grid.rangeStart,
      dateTo: grid.rangeEnd,
      periodHeading: formatMonthHeading(grid.year, grid.month),
    };
  }

  if (filters.view === "week") {
    const week = getWeekDateRange(filters.date);
    return {
      dateFrom: week.dateFrom,
      dateTo: week.dateTo,
      periodHeading: `${formatDhakaShortDate(week.dateFrom)} – ${formatDhakaShortDate(week.dateTo)}`,
    };
  }

  if (filters.view === "day") {
    return {
      dateFrom: filters.date,
      dateTo: filters.date,
      periodHeading: formatDhakaDateHeading(filters.date),
    };
  }

  // list view
  const heading =
    filters.dateFrom && filters.dateTo
      ? `${formatDhakaShortDate(filters.dateFrom)} – ${formatDhakaShortDate(filters.dateTo)}`
      : filters.dateFrom
        ? `From ${formatDhakaShortDate(filters.dateFrom)}`
        : filters.dateTo
          ? `Until ${formatDhakaShortDate(filters.dateTo)}`
          : "All Scheduled Slots";

  return {
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    periodHeading: heading,
  };
}

export function useScheduleNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const storedView = React.useSyncExternalStore(
    subscribeStorageNoop,
    readStoredScheduleView,
    getServerStoredView
  );

  const todayStr = getDhakaTodayDateString();
  const urlView = matchOption(searchParams.get("view"), VALID_VIEWS);
  const urlDate = searchParams.get("date")?.trim();
  const rawDateFrom = searchParams.get("dateFrom")?.trim();
  const rawDateTo = searchParams.get("dateTo")?.trim();

  const filters = React.useMemo<ScheduleFilters>(() => {
    const view = urlView ?? storedView;
    const date = urlDate && isValidDateString(urlDate) ? urlDate : todayStr;
    const dateFrom =
      rawDateFrom && isValidDateString(rawDateFrom) ? rawDateFrom : undefined;
    const dateTo =
      rawDateTo && isValidDateString(rawDateTo) ? rawDateTo : undefined;
    const mode = matchOption(searchParams.get("mode"), VALID_MODES);
    const status = matchOption(searchParams.get("status"), VALID_STATUSES);
    const sort =
      matchOption(searchParams.get("sort"), VALID_SORTS) ?? "earliest";

    const rawPage = searchParams.get("page")?.trim() ?? "";
    const parsedPage = /^\d+$/.test(rawPage) ? Number.parseInt(rawPage, 10) : 1;
    const page =
      Number.isSafeInteger(parsedPage) && parsedPage >= 1
        ? parsedPage
        : DEFAULT_SCHEDULE_PAGE;

    const rawLimit = searchParams.get("limit")?.trim() ?? "";
    const parsedLimit = /^\d+$/.test(rawLimit)
      ? Number.parseInt(rawLimit, 10)
      : DEFAULT_SCHEDULE_LIST_LIMIT;
    const limit = SCHEDULE_LIST_PAGE_SIZE_OPTIONS.includes(
      parsedLimit as (typeof SCHEDULE_LIST_PAGE_SIZE_OPTIONS)[number]
    )
      ? parsedLimit
      : DEFAULT_SCHEDULE_LIST_LIMIT;

    return {
      view,
      date,
      ...(dateFrom ? { dateFrom } : {}),
      ...(dateTo ? { dateTo } : {}),
      ...(mode ? { mode } : {}),
      ...(status ? { status } : {}),
      sort,
      page,
      limit,
    };
  }, [rawDateFrom, rawDateTo, searchParams, storedView, todayStr, urlDate, urlView]);

  const requestedCreateAction =
    searchParams.get("action")?.trim().toLowerCase() === "create";

  const pushFilters = React.useCallback(
    (patch: Partial<ScheduleFilters>, mode: "push" | "replace" = "replace") => {
      const next: ScheduleFilters = {
        ...filters,
        ...patch,
      };
      if (patch.view && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(SCHEDULE_VIEW_STORAGE_KEY, patch.view);
        } catch {
          // Ignore storage quota failures
        }
      }
      const query = serializeScheduleFiltersToQuery(next);
      const targetUrl = query ? `${pathname}?${query}` : pathname;
      if (mode === "push") {
        router.push(targetUrl, { scroll: false });
      } else {
        router.replace(targetUrl, { scroll: false });
      }
    },
    [filters, pathname, router]
  );

  const goToPreviousPeriod = React.useCallback(() => {
    if (filters.view === "month") {
      const parts = parseDateStringParts(filters.date);
      const shifted = shiftMonth(parts.year, parts.month, -1);
      pushFilters({
        date: formatDatePartsToString(shifted.year, shifted.month, 1),
      });
      return;
    }
    if (filters.view === "week") {
      pushFilters({ date: addDaysToDateString(filters.date, -7) });
      return;
    }
    if (filters.view === "day") {
      pushFilters({ date: addDaysToDateString(filters.date, -1) });
      return;
    }
  }, [filters.date, filters.view, pushFilters]);

  const goToNextPeriod = React.useCallback(() => {
    if (filters.view === "month") {
      const parts = parseDateStringParts(filters.date);
      const shifted = shiftMonth(parts.year, parts.month, 1);
      pushFilters({
        date: formatDatePartsToString(shifted.year, shifted.month, 1),
      });
      return;
    }
    if (filters.view === "week") {
      pushFilters({ date: addDaysToDateString(filters.date, 7) });
      return;
    }
    if (filters.view === "day") {
      pushFilters({ date: addDaysToDateString(filters.date, 1) });
      return;
    }
  }, [filters.date, filters.view, pushFilters]);

  const goToToday = React.useCallback(() => {
    pushFilters({ date: getDhakaTodayDateString() });
  }, [pushFilters]);

  const clearFilters = React.useCallback(() => {
    pushFilters({
      dateFrom: undefined,
      dateTo: undefined,
      mode: undefined,
      status: undefined,
      sort: "earliest",
      page: DEFAULT_SCHEDULE_PAGE,
    });
  }, [pushFilters]);

  const visibleRange = React.useMemo(
    () => computeVisibleScheduleRange(filters),
    [filters]
  );

  const hasActiveFilters = Boolean(
    filters.mode ||
      filters.status ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.sort !== "earliest"
  );

  return {
    filters,
    todayStr,
    visibleRange,
    hasActiveFilters,
    requestedCreateAction,
    setView: (view: ScheduleViewMode) =>
      pushFilters({ view, page: DEFAULT_SCHEDULE_PAGE }, "push"),
    selectDate: (date: string) => pushFilters({ date }),
    updateFilters: pushFilters,
    goToPreviousPeriod,
    goToNextPeriod,
    goToToday,
    clearFilters,
  };
}
