"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DoctorReviewSummary } from "@/features/doctors/components/doctor-review-summary";
import { PatientReviewCard } from "@/features/doctors/components/patient-review-card";
import { useDoctorReviews } from "@/features/doctors/hooks/use-doctor-reviews";
import type { DoctorReviewSortOption } from "@/features/doctors/types/doctor.types";

const REVIEWS_PER_PAGE = 5;

export interface DoctorReviewsProps {
  doctorId: string;
  averageRating: number | null;
  totalReviews: number;
}

export function DoctorReviews({
  doctorId,
  averageRating,
  totalReviews,
}: DoctorReviewsProps) {
  const [page, setPage] = React.useState(1);
  const [sort, setSort] = React.useState<DoctorReviewSortOption>("recent");

  const { reviews, summary, meta, isPending, isError, isFetching, refetch } =
    useDoctorReviews({
      doctorId,
      page,
      limit: REVIEWS_PER_PAGE,
      sort,
    });

  const handleSortChange = (nextSort: DoctorReviewSortOption) => {
    setSort(nextSort);
    setPage(1);
  };

  return (
    <section
      aria-labelledby="patient-reviews-heading"
      className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-2xs"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <h2
            id="patient-reviews-heading"
            className="font-heading text-xl font-semibold tracking-tight text-foreground"
          >
            Patient Reviews
          </h2>
          <p className="text-xs text-muted-foreground">
            Public feedback shared by patients after completed appointments.
          </p>
        </div>

        {!isPending && reviews.length > 0 ? (
          <Select
            value={sort}
            onValueChange={(value) =>
              handleSortChange(value as DoctorReviewSortOption)
            }
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort patient reviews"
              className="w-[164px]"
            >
              <SelectValue placeholder="Sort reviews" />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              <SelectItem value="recent">Most Recent</SelectItem>
              <SelectItem value="highest">Highest Rating</SelectItem>
              <SelectItem value="lowest">Lowest Rating</SelectItem>
            </SelectContent>
          </Select>
        ) : null}
      </div>

      {/* Independent Review Loading / Error / Content */}
      {isPending ? (
        <div
          aria-label="Loading patient reviews"
          aria-busy="true"
          className="space-y-4"
        >
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-destructive-border bg-destructive-subtle/35 p-5 text-center"
        >
          <p className="text-sm font-medium text-foreground">
            Unable to load patient reviews right now.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void refetch();
            }}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>Try again</span>
          </Button>
        </div>
      ) : (
        <>
          <DoctorReviewSummary
            summary={summary}
            fallbackAverageRating={averageRating}
            fallbackTotalReviews={totalReviews}
          />

          {reviews.length > 0 ? (
            <div
              aria-busy={isFetching}
              className="space-y-3"
            >
              {reviews.map((review) => (
                <PatientReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : null}

          {meta.totalPages > 1 ? (
            <nav
              aria-label="Patient reviews pagination"
              className="flex items-center justify-between border-t border-border/70 pt-4"
            >
              <p className="text-xs text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1 || isFetching}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  <span>Previous</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages || isFetching}
                  onClick={() =>
                    setPage((p) => Math.min(meta.totalPages, p + 1))
                  }
                >
                  <span>Next</span>
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          ) : null}
        </>
      )}
    </section>
  );
}
