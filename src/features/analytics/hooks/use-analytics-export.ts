"use client";

import * as React from "react";
import { toast } from "sonner";

import type { OperatorAnalyticsData } from "@/features/analytics/types/analytics.types";
import {
  buildAnalyticsReportFilename,
  serializeAnalyticsReportCsv,
  triggerCsvDownload,
} from "@/features/analytics/utils/analytics-export.utils";

export function useAnalyticsExport() {
  const [isExporting, setIsExporting] = React.useState(false);

  const exportReport = React.useCallback(
    (
      analytics: OperatorAnalyticsData | null,
      options?: {
        periodLabel?: string;
        dateFrom?: string;
        dateTo?: string;
      }
    ) => {
      if (
        !analytics ||
        isExporting ||
        (analytics.summary.totalAppointments === 0 &&
          analytics.summary.totalRevenue === 0 &&
          (analytics.monthlyBreakdown?.length ?? 0) === 0)
      ) {
        toast.info("No aggregate analytics data is available to export.");
        return;
      }

      setIsExporting(true);
      try {
        const csv = serializeAnalyticsReportCsv(analytics, {
          periodLabel: options?.periodLabel,
        });
        const filename = buildAnalyticsReportFilename(
          options?.dateFrom ?? analytics.period?.dateFrom,
          options?.dateTo ?? analytics.period?.dateTo
        );
        triggerCsvDownload(csv, filename);
        toast.success("Aggregate analytics report downloaded.", {
          id: "analytics-export-success",
        });
      } catch {
        toast.error("Unable to generate the CSV analytics report.", {
          id: "analytics-export-error",
        });
      } finally {
        setIsExporting(false);
      }
    },
    [isExporting]
  );

  return {
    exportReport,
    isExporting,
  };
}
