"use client";

import Link from "next/link";
import { CalendarSearch, RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface AppointmentEmptyStateProps {
  hasFilters: boolean;
  onResetFilters?: () => void;
}

export function AppointmentEmptyState({
  hasFilters,
  onResetFilters,
}: AppointmentEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-2xs">
      <span className="mb-3 inline-flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
        <CalendarSearch className="size-6" aria-hidden="true" />
      </span>

      <h2 className="font-heading text-lg font-semibold text-foreground">
        {hasFilters
          ? "No appointments match your filters"
          : "No appointments recorded yet"}
      </h2>

      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {hasFilters
          ? "Try adjusting your search keywords, date range, or status filters to see more consultations."
          : "Find a verified specialist on CareSync to reserve your first online or in-person consultation slot."}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {hasFilters && onResetFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={onResetFilters}
            className="gap-1.5"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Reset Filters</span>
          </Button>
        ) : null}

        <Button asChild className="gap-1.5">
          <Link href={PUBLIC_ROUTES.DOCTORS}>
            <Search className="size-4" aria-hidden="true" />
            <span>Find a Specialist</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
