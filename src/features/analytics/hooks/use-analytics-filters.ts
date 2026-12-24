"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DEFAULT_ANALYTICS_PERIOD } from "@/constants/analytics";
import { analyticsPeriodPresetSchema } from "@/features/analytics/schemas/analytics-filter.schema";
import type {
  AnalyticsFilters,
  AnalyticsPeriodPreset,
} from "@/features/analytics/types/analytics.types";
import {
  resolveAnalyticsReportingPeriod,
  toAnalyticsQueryFilters,
} from "@/features/analytics/utils/analytics-period.utils";
import { isValidDateString } from "@/features/schedule/utils/schedule-date.utils";

export function useAnalyticsFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlPeriodRaw = searchParams.get("period");
  const urlDateFrom = searchParams.get("dateFrom") ?? undefined;
  const urlDateTo = searchParams.get("dateTo") ?? undefined;

  const parsedPreset = urlPeriodRaw
    ? analyticsPeriodPresetSchema.safeParse(urlPeriodRaw)
    : null;

  const resolvedPreset: AnalyticsPeriodPreset =
    urlDateFrom &&
    urlDateTo &&
    isValidDateString(urlDateFrom) &&
    isValidDateString(urlDateTo) &&
    urlDateFrom <= urlDateTo &&
    (!urlPeriodRaw || urlPeriodRaw === "custom")
      ? "custom"
      : parsedPreset?.success && parsedPreset.data !== "custom"
        ? parsedPreset.data
        : DEFAULT_ANALYTICS_PERIOD;

  const resolvedPeriod = React.useMemo(
    () =>
      resolveAnalyticsReportingPeriod({
        preset: resolvedPreset,
        dateFrom: urlDateFrom,
        dateTo: urlDateTo,
      }),
    [resolvedPreset, urlDateFrom, urlDateTo]
  );

  const queryFilters: AnalyticsFilters = React.useMemo(
    () => toAnalyticsQueryFilters(resolvedPeriod),
    [resolvedPeriod]
  );

  const selectPreset = React.useCallback(
    (preset: AnalyticsPeriodPreset) => {
      const next = new URLSearchParams(searchParams.toString());
      if (preset === DEFAULT_ANALYTICS_PERIOD) {
        next.delete("period");
        next.delete("dateFrom");
        next.delete("dateTo");
      } else {
        next.set("period", preset);
        next.delete("dateFrom");
        next.delete("dateTo");
      }

      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const applyCustomDateRange = React.useCallback(
    (dateFrom: string, dateTo: string) => {
      if (
        !isValidDateString(dateFrom) ||
        !isValidDateString(dateTo) ||
        dateFrom > dateTo
      ) {
        return;
      }
      const next = new URLSearchParams(searchParams.toString());
      next.set("period", "custom");
      next.set("dateFrom", dateFrom);
      next.set("dateTo", dateTo);

      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const resetToDefault = React.useCallback(() => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("period");
    next.delete("dateFrom");
    next.delete("dateTo");

    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  return {
    resolvedPeriod,
    queryFilters,
    selectPreset,
    applyCustomDateRange,
    resetToDefault,
    isDefaultPeriod: resolvedPeriod.preset === DEFAULT_ANALYTICS_PERIOD,
  };
}
