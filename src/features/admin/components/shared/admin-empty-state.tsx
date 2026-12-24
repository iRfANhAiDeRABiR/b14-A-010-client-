"use client";

import type { LucideIcon } from "lucide-react";
import { RotateCcw, SearchX } from "lucide-react";

import { DashboardEmptyState } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";

export interface AdminEmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  onResetFilters?: () => void;
  resetLabel?: string;
}

export function AdminEmptyState({
  icon = SearchX,
  title,
  description,
  onResetFilters,
  resetLabel = "Reset Filters",
}: AdminEmptyStateProps) {
  return (
    <DashboardEmptyState
      icon={icon}
      title={title}
      description={description}
      action={
        onResetFilters ? (
          <Button type="button" variant="outline" onClick={onResetFilters}>
            <RotateCcw className="mr-1.5 size-4" aria-hidden="true" />
            {resetLabel}
          </Button>
        ) : undefined
      }
    />
  );
}
