"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConsultationModeFilter } from "@/features/doctors/components/consultation-mode-filter";
import { DepartmentFilter } from "@/features/doctors/components/department-filter";
import { FeeRangeFilter } from "@/features/doctors/components/fee-range-filter";
import { LocationFilter } from "@/features/doctors/components/location-filter";
import { RatingFilter } from "@/features/doctors/components/rating-filter";
import type { DoctorFilters } from "@/features/doctors/types/doctor.types";
import { cn } from "@/lib/utils";

export interface DoctorFilterSidebarProps {
  filters: DoctorFilters;
  activeFilterCount: number;
  feeRangeWarning?: string;
  onUpdateFilters: (
    patch: Partial<DoctorFilters>,
    options?: { resetPage?: boolean; history?: "push" | "replace" }
  ) => void;
  onResetAll: () => void;
  className?: string;
}

const DEFAULT_OPEN_SECTIONS = [
  "department",
  "location",
  "fee",
  "mode",
  "rating",
];

export function DoctorFilterSidebar({
  filters,
  activeFilterCount,
  feeRangeWarning,
  onUpdateFilters,
  onResetAll,
  className,
}: DoctorFilterSidebarProps) {
  return (
    <aside
      aria-label="Specialist filters"
      className={cn(
        "rounded-2xl border border-border bg-card shadow-xs",
        "lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-border/80 px-5 py-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="size-4 text-primary"
            aria-hidden="true"
          />
          <h2 className="font-heading text-base font-semibold text-foreground">
            Filters
          </h2>
          {activeFilterCount > 0 ? (
            <Badge
              variant="secondary"
              className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px] font-semibold"
            >
              {activeFilterCount}
            </Badge>
          ) : null}
        </div>

        {activeFilterCount > 0 || feeRangeWarning ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetAll}
            className="h-7 px-2 text-xs font-medium text-primary hover:bg-accent hover:text-primary"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset All</span>
          </Button>
        ) : null}
      </div>

      {/* Collapsible Filter Groups */}
      <div className="px-5 py-2">
        <Accordion
          type="multiple"
          defaultValue={DEFAULT_OPEN_SECTIONS}
          className="divide-y divide-border/70"
        >
          <AccordionItem value="department" className="border-none py-1.5">
            <AccordionTrigger className="py-2.5 text-sm font-semibold text-foreground hover:no-underline">
              Medical Department
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-2">
              <DepartmentFilter
                idPrefix="desktop-dept"
                value={filters.department}
                onChange={(department) =>
                  onUpdateFilters({ department }, { resetPage: true })
                }
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="location" className="border-none py-1.5">
            <AccordionTrigger className="py-2.5 text-sm font-semibold text-foreground hover:no-underline">
              Location
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-2">
              <LocationFilter
                id="desktop-location-filter"
                value={filters.location}
                onChange={(location) =>
                  onUpdateFilters({ location }, { resetPage: true })
                }
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="fee" className="border-none py-1.5">
            <AccordionTrigger className="py-2.5 text-sm font-semibold text-foreground hover:no-underline">
              Consultation Fee
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-2">
              <FeeRangeFilter
                idPrefix="desktop-fee"
                minFee={filters.minFee}
                maxFee={filters.maxFee}
                externalError={feeRangeWarning}
                onChange={({ minFee, maxFee }) =>
                  onUpdateFilters(
                    { minFee, maxFee },
                    { resetPage: true, history: "replace" }
                  )
                }
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="mode" className="border-none py-1.5">
            <AccordionTrigger className="py-2.5 text-sm font-semibold text-foreground hover:no-underline">
              Consultation Mode
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-2">
              <ConsultationModeFilter
                idPrefix="desktop-mode"
                value={filters.mode}
                onChange={(mode) =>
                  onUpdateFilters({ mode }, { resetPage: true })
                }
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="rating" className="border-none py-1.5">
            <AccordionTrigger className="py-2.5 text-sm font-semibold text-foreground hover:no-underline">
              Patient Rating
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-2">
              <RatingFilter
                idPrefix="desktop-rating"
                value={filters.minRating}
                onChange={(minRating) =>
                  onUpdateFilters({ minRating }, { resetPage: true })
                }
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </aside>
  );
}
