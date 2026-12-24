"use client";

import * as React from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ConsultationModeFilter } from "@/features/doctors/components/consultation-mode-filter";
import { DepartmentFilter } from "@/features/doctors/components/department-filter";
import { FeeRangeFilter } from "@/features/doctors/components/fee-range-filter";
import { LocationFilter } from "@/features/doctors/components/location-filter";
import { RatingFilter } from "@/features/doctors/components/rating-filter";
import type { DoctorFilters } from "@/features/doctors/types/doctor.types";

type DraftFilterFields = Pick<
  DoctorFilters,
  "department" | "location" | "minFee" | "maxFee" | "mode" | "minRating"
>;

export interface MobileFilterDrawerProps {
  filters: DoctorFilters;
  activeFilterCount: number;
  feeRangeWarning?: string;
  onApplyDraft: (draft: DraftFilterFields) => void;
  onResetAll: () => void;
}

function extractDraftFields(filters: DoctorFilters): DraftFilterFields {
  return {
    department: filters.department,
    location: filters.location,
    minFee: filters.minFee,
    maxFee: filters.maxFee,
    mode: filters.mode,
    minRating: filters.minRating,
  };
}

export function MobileFilterDrawer({
  filters,
  activeFilterCount,
  feeRangeWarning,
  onApplyDraft,
  onResetAll,
}: MobileFilterDrawerProps) {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<DraftFilterFields>(() =>
    extractDraftFields(filters)
  );

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraft(extractDraftFields(filters));
    }
    setOpen(nextOpen);
  };

  const handleResetDraft = () => {
    setDraft({
      department: undefined,
      location: undefined,
      minFee: undefined,
      maxFee: undefined,
      mode: undefined,
      minRating: undefined,
    });
  };

  const handleApply = () => {
    onApplyDraft(draft);
    setOpen(false);
  };

  const handleResetAndClose = () => {
    handleResetDraft();
    onResetAll();
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 lg:hidden"
          aria-label={
            activeFilterCount > 0
              ? `Open filters, ${activeFilterCount} active`
              : "Open filters"
          }
        >
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          <span>Filters</span>
          {activeFilterCount > 0 ? (
            <Badge
              variant="secondary"
              className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px] font-semibold"
            >
              {activeFilterCount}
            </Badge>
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex w-full max-w-sm flex-col gap-0 p-0"
      >
        <SheetHeader className="border-b border-border px-5 py-4 pr-12">
          <div className="flex items-center justify-between gap-2">
            <SheetTitle className="flex items-center gap-2 text-base font-semibold">
              <SlidersHorizontal
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <span>Filters</span>
            </SheetTitle>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetDraft}
              className="h-7 px-2 text-xs text-primary hover:bg-accent"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              <span>Reset All</span>
            </Button>
          </div>
          <SheetDescription className="text-xs">
            Narrow specialists by department, city, consultation fee, mode, or
            patient rating.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          <Accordion
            type="multiple"
            defaultValue={["department", "location", "fee", "mode", "rating"]}
            className="divide-y divide-border/70"
          >
            <AccordionItem value="department" className="border-none py-1.5">
              <AccordionTrigger className="py-2.5 text-sm font-semibold hover:no-underline">
                Medical Department
              </AccordionTrigger>
              <AccordionContent className="pt-1 pb-2">
                <DepartmentFilter
                  idPrefix="mobile-dept"
                  value={draft.department}
                  onChange={(department) =>
                    setDraft((prev) => ({ ...prev, department }))
                  }
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="location" className="border-none py-1.5">
              <AccordionTrigger className="py-2.5 text-sm font-semibold hover:no-underline">
                Location
              </AccordionTrigger>
              <AccordionContent className="pt-1 pb-2">
                <LocationFilter
                  id="mobile-location-filter"
                  value={draft.location}
                  onChange={(location) =>
                    setDraft((prev) => ({ ...prev, location }))
                  }
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="fee" className="border-none py-1.5">
              <AccordionTrigger className="py-2.5 text-sm font-semibold hover:no-underline">
                Consultation Fee
              </AccordionTrigger>
              <AccordionContent className="pt-1 pb-2">
                <FeeRangeFilter
                  idPrefix="mobile-fee"
                  minFee={draft.minFee}
                  maxFee={draft.maxFee}
                  externalError={feeRangeWarning}
                  onChange={({ minFee, maxFee }) =>
                    setDraft((prev) => ({ ...prev, minFee, maxFee }))
                  }
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="mode" className="border-none py-1.5">
              <AccordionTrigger className="py-2.5 text-sm font-semibold hover:no-underline">
                Consultation Mode
              </AccordionTrigger>
              <AccordionContent className="pt-1 pb-2">
                <ConsultationModeFilter
                  idPrefix="mobile-mode"
                  value={draft.mode}
                  onChange={(mode) => setDraft((prev) => ({ ...prev, mode }))}
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="rating" className="border-none py-1.5">
              <AccordionTrigger className="py-2.5 text-sm font-semibold hover:no-underline">
                Patient Rating
              </AccordionTrigger>
              <AccordionContent className="pt-1 pb-2">
                <RatingFilter
                  idPrefix="mobile-rating"
                  value={draft.minRating}
                  onChange={(minRating) =>
                    setDraft((prev) => ({ ...prev, minRating }))
                  }
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <SheetFooter className="grid grid-cols-2 gap-2.5 border-t border-border bg-card px-5 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <Button
            type="button"
            variant="outline"
            onClick={handleResetAndClose}
            className="w-full"
          >
            Reset
          </Button>
          <Button
            type="button"
            variant="default"
            onClick={handleApply}
            className="w-full"
          >
            Apply Filters
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
