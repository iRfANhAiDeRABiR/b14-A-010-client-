"use client";

import { RefreshCw } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AnalyticsExportButton } from "@/features/analytics/components/analytics-export-button";
import { formatDate } from "@/utils";

export interface AnalyticsHeaderProps {
  periodLabel: string;
  lastUpdatedAt: string | null;
  isRefreshing: boolean;
  isDemoPreview?: boolean;
  canExport: boolean;
  isExporting: boolean;
  onRefresh: () => void;
  onExport: () => void;
}

export function AnalyticsHeader({
  periodLabel,
  lastUpdatedAt,
  isRefreshing,
  isDemoPreview = false,
  canExport,
  isExporting,
  onRefresh,
  onExport,
}: AnalyticsHeaderProps) {
  const formattedUpdateTime = lastUpdatedAt
    ? formatDate(lastUpdatedAt, {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <DashboardPageHeader
      title="Analytics & Earnings"
      description="Track your consultations, verified revenue and patient feedback over time."
      badge={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="text-xs font-medium">
            {periodLabel}
          </Badge>
          {formattedUpdateTime ? (
            <span className="text-xs text-muted-foreground">
              Last updated: {formattedUpdateTime}
            </span>
          ) : null}
          {isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-xs text-warning"
            >
              Development Preview
            </Badge>
          ) : null}
        </div>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh analytics data"
            className="gap-1.5"
          >
            <RefreshCw
              className={isRefreshing ? "size-3.5 animate-spin" : "size-3.5"}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>

          <AnalyticsExportButton
            disabled={!canExport}
            isExporting={isExporting}
            onExport={onExport}
          />
        </div>
      }
    />
  );
}
