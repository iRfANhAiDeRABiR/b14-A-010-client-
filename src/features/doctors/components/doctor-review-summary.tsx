import { Star } from "lucide-react";

import type { DoctorReviewSummary } from "@/features/doctors/types/doctor.types";
import { cn } from "@/lib/utils";

export interface DoctorReviewSummaryProps {
  summary: DoctorReviewSummary | null;
  fallbackAverageRating?: number | null;
  fallbackTotalReviews?: number;
}

export function DoctorReviewSummary({
  summary,
  fallbackAverageRating = null,
  fallbackTotalReviews = 0,
}: DoctorReviewSummaryProps) {
  const totalReviews = summary?.totalReviews ?? fallbackTotalReviews;
  const averageRating = summary?.averageRating ?? fallbackAverageRating;
  const hasReviews =
    totalReviews > 0 &&
    typeof averageRating === "number" &&
    Number.isFinite(averageRating) &&
    averageRating > 0;

  if (!hasReviews) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-5 text-center">
        <p className="text-sm font-medium text-foreground">
          No patient reviews yet.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Verified patient reviews appear here after completed consultations.
        </p>
      </div>
    );
  }

  const distribution = summary?.distribution ?? [];
  const roundedStars = Math.round(averageRating);
  const reviewWord = totalReviews === 1 ? "review" : "reviews";

  return (
    <div className="grid grid-cols-1 gap-6 rounded-xl border border-border/80 bg-muted/25 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center">
      {/* Aggregate Score */}
      <div className="space-y-1.5 text-center sm:border-r sm:border-border/70 sm:pr-5 sm:text-left">
        <p className="font-heading text-3xl font-bold tracking-tight text-foreground">
          {averageRating.toFixed(1)}
          <span className="text-base font-medium text-muted-foreground">
            {" "}
            / 5
          </span>
        </p>

        <div
          aria-label={`Rated ${averageRating.toFixed(1)} out of 5 stars`}
          className="flex items-center justify-center gap-0.5 sm:justify-start"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={cn(
                "size-4",
                index < roundedStars
                  ? "fill-rating text-rating"
                  : "text-muted-foreground/35"
              )}
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          Based on {totalReviews} {reviewWord}
        </p>
      </div>

      {/* Distribution Bars (server-aggregated across all reviews) */}
      {distribution.length > 0 ? (
        <div
          aria-label="Rating breakdown"
          className="space-y-2"
        >
          {distribution.map((row) => {
            const safePct = Math.min(100, Math.max(0, row.percentage));
            return (
              <div
                key={row.stars}
                className="grid grid-cols-[54px_minmax(0,1fr)_36px] items-center gap-2.5 text-xs"
              >
                <span className="font-medium text-muted-foreground">
                  {row.stars} {row.stars === 1 ? "star" : "stars"}
                </span>

                <div
                  role="progressbar"
                  aria-label={`${row.stars} stars: ${safePct}%`}
                  aria-valuenow={safePct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${safePct}%` }}
                  />
                </div>

                <span className="text-right text-muted-foreground">
                  {safePct}%
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
