import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export interface DoctorRatingProps {
  averageRating: number | null | undefined;
  totalReviews: number;
  className?: string;
}

export function DoctorRating({
  averageRating,
  totalReviews,
  className,
}: DoctorRatingProps) {
  const hasReviews =
    totalReviews > 0 &&
    typeof averageRating === "number" &&
    Number.isFinite(averageRating) &&
    averageRating > 0;

  if (!hasReviews) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 text-xs text-muted-foreground",
          className
        )}
      >
        <Star
          className="size-3.5 shrink-0 text-muted-foreground/60"
          aria-hidden="true"
        />
        <span>No reviews yet</span>
      </div>
    );
  }

  const formattedRating = averageRating.toFixed(1);
  const reviewWord = totalReviews === 1 ? "review" : "reviews";

  return (
    <div
      aria-label={`Rated ${formattedRating} out of 5 based on ${totalReviews} ${reviewWord}`}
      className={cn("inline-flex items-center gap-1.5 text-xs", className)}
    >
      <Star
        className="size-3.5 shrink-0 fill-rating text-rating"
        aria-hidden="true"
      />
      <span className="font-semibold text-foreground">{formattedRating}</span>
      <span className="text-muted-foreground">
        ({totalReviews} {reviewWord})
      </span>
    </div>
  );
}
