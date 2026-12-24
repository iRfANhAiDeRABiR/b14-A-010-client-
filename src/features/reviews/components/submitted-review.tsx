import { CheckCircle2, Star } from "lucide-react";

import type { AppointmentReviewSummary } from "@/features/appointments/types/appointment.types";
import { RATING_LABELS } from "@/features/reviews/schemas/review.schema";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils";

export interface SubmittedReviewProps {
  review: AppointmentReviewSummary;
  doctorName?: string;
}

export function SubmittedReview({ review, doctorName }: SubmittedReviewProps) {
  const ratingLabel = RATING_LABELS[review.rating] ?? "Rated";

  return (
    <div className="space-y-3 rounded-2xl border border-success-border bg-success-subtle/35 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
          <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
          <span>Your Review Was Submitted</span>
        </div>

        <span className="text-xs text-muted-foreground">
          {formatDate(review.createdAt)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex items-center gap-1"
          aria-label={`Rated ${review.rating} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={cn(
                "size-4",
                star <= review.rating
                  ? "fill-warning text-warning"
                  : "text-muted-foreground/35"
              )}
              aria-hidden="true"
            />
          ))}
        </div>

        <span className="text-xs font-semibold text-foreground">
          {review.rating}/5 · {ratingLabel}
        </span>

        {doctorName ? (
          <span className="text-xs text-muted-foreground">
            for {doctorName}
          </span>
        ) : null}
      </div>

      {review.comment ? (
        <p className="rounded-xl border border-border/70 bg-card/85 px-3.5 py-2.5 text-sm leading-relaxed text-foreground">
          {review.comment}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Rating submitted without additional written comments.
        </p>
      )}
    </div>
  );
}
