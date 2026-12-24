"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { ChartCard, ChartEmptyState } from "@/components/dashboard/charts";
import { RatingDistribution } from "@/features/analytics/components/rating-distribution";
import type { RatingDistributionItem } from "@/features/analytics/types/analytics.types";
import { normalizeRatingDistribution } from "@/features/analytics/utils/chart-data.utils";

function FractionalStars({ rating }: { rating: number }) {
  return (
    <div
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      className="inline-flex items-center gap-1"
    >
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const fillRatio = Math.min(1, Math.max(0, rating - (starIndex - 1)));
        const widthPct = `${Math.round(fillRatio * 100)}%`;

        return (
          <span
            key={starIndex}
            className="relative inline-block size-4 text-muted-foreground/30"
          >
            <Star className="size-4" aria-hidden="true" />
            {fillRatio > 0 ? (
              <span
                className="absolute inset-0 overflow-hidden text-rating"
                style={{ width: widthPct }}
              >
                <Star className="size-4 fill-rating" aria-hidden="true" />
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

export interface PatientRatingSummaryProps {
  averageRating: number | null;
  totalReviews: number;
  distribution?: readonly RatingDistributionItem[];
}

export function PatientRatingSummary({
  averageRating,
  totalReviews,
  distribution,
}: PatientRatingSummaryProps) {
  const normalized = React.useMemo(
    () => normalizeRatingDistribution(distribution, totalReviews),
    [distribution, totalReviews]
  );

  const hasRatings =
    averageRating !== null &&
    averageRating !== undefined &&
    totalReviews > 0;

  return (
    <ChartCard
      title="Patient Ratings"
      description="Verified feedback distribution submitted by patients after completed consultations."
    >
      {!hasRatings ? (
        <ChartEmptyState
          icon={Star}
          title="No patient ratings yet"
          message="Ratings will appear after patients submit feedback on completed consultations."
          heightClassName="min-h-[210px]"
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/25 p-4">
            <div className="space-y-1">
              <p className="font-heading text-3xl font-bold text-foreground tabular-nums">
                {averageRating.toFixed(1)}{" "}
                <span className="text-base font-medium text-muted-foreground">
                  / 5
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                Based on {totalReviews}{" "}
                {totalReviews === 1 ? "patient review" : "patient reviews"}
              </p>
            </div>

            <FractionalStars rating={averageRating} />
          </div>

          {normalized.buckets.length > 0 ? (
            <RatingDistribution buckets={normalized.buckets} />
          ) : null}
        </div>
      )}
    </ChartCard>
  );
}
