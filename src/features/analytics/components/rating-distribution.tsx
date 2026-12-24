"use client";

import type { NormalizedRatingBucket } from "@/features/analytics/utils/chart-data.utils";

export interface RatingDistributionProps {
  buckets: readonly NormalizedRatingBucket[];
}

export function RatingDistribution({ buckets }: RatingDistributionProps) {
  return (
    <ul
      aria-label="Rating score distribution from 5 stars to 1 star"
      className="space-y-2.5 text-xs"
    >
      {buckets.map((bucket) => (
        <li key={bucket.rating} className="flex items-center gap-3">
          <span className="w-14 shrink-0 font-medium text-muted-foreground tabular-nums">
            {bucket.rating} {bucket.rating === 1 ? "star" : "stars"}
          </span>

          <div
            role="progressbar"
            aria-label={`${bucket.rating} star rating count`}
            aria-valuenow={Math.round(bucket.percentage)}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-rating transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, bucket.percentage))}%`,
              }}
            />
          </div>

          <span className="w-10 shrink-0 text-right font-semibold text-foreground tabular-nums">
            {bucket.count}
          </span>
        </li>
      ))}
    </ul>
  );
}
