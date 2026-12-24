"use client";

import Link from "next/link";
import { RotateCcw, SearchX, Sparkles, Stethoscope } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import type { DoctorFilters } from "@/features/doctors/types/doctor.types";

export interface DoctorEmptyStateProps {
  filters: DoctorFilters;
  hasActiveFilters: boolean;
  isOutOfRangePage?: boolean;
  totalAvailable?: number;
  onClearFilters: () => void;
  onReturnToFirstPage?: () => void;
}

function buildContextualDescription(
  filters: DoctorFilters,
  hasActiveFilters: boolean
): string {
  if (!hasActiveFilters) {
    return "No verified specialists are listed right now. Please check back shortly or explore our medical guidance assistant.";
  }

  if (filters.department && filters.location) {
    return `No ${filters.department.toLowerCase()} specialists matched your filters in ${filters.location}. Try broadening your fee range, consultation mode, or location.`;
  }

  if (filters.department) {
    return `No ${filters.department.toLowerCase()} specialists matched your current filters. Try adjusting your fee range, rating, or consultation mode.`;
  }

  if (filters.location) {
    return `We couldn't find matching specialists in ${filters.location}. Try searching another city, switching to Online consultations, or clearing filters.`;
  }

  return "We couldn't find any specialists matching your current search. Try another location, department, or consultation fee range.";
}

export function DoctorEmptyState({
  filters,
  hasActiveFilters,
  isOutOfRangePage = false,
  totalAvailable = 0,
  onClearFilters,
  onReturnToFirstPage,
}: DoctorEmptyStateProps) {
  if (isOutOfRangePage && totalAvailable > 0 && onReturnToFirstPage) {
    return (
      <EmptyState
        icon={SearchX}
        title="This page has no specialists"
        description={`You requested page ${filters.page}, which exceeds the available pages for the ${totalAvailable} matching specialists.`}
        action={
          <>
            <Button type="button" onClick={onReturnToFirstPage}>
              Return to Page 1
            </Button>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={onClearFilters}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                <span>Clear All Filters</span>
              </Button>
            ) : null}
          </>
        }
      />
    );
  }

  const title = hasActiveFilters
    ? "No specialists found"
    : "No specialists available right now";

  const description = buildContextualDescription(filters, hasActiveFilters);

  return (
    <EmptyState
      icon={hasActiveFilters ? SearchX : Stethoscope}
      title={title}
      description={description}
      action={
        <>
          {hasActiveFilters ? (
            <Button type="button" onClick={onClearFilters}>
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Clear All Filters</span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
          >
            <Stethoscope className="size-4" aria-hidden="true" />
            <span>Browse All Specialists</span>
          </Button>

          <Button variant="ghost" asChild>
            <Link href={PUBLIC_ROUTES.AI_ASSISTANT}>
              <Sparkles className="size-4 text-primary" aria-hidden="true" />
              <span>Explore AI Health Assistant</span>
            </Link>
          </Button>
        </>
      }
    />
  );
}
