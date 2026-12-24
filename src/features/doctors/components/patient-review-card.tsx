import { BadgeCheck, Star } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { DoctorReviewItem } from "@/features/doctors/types/doctor.types";
import { cn } from "@/lib/utils";
import { formatDate, getInitials } from "@/utils";

export interface PatientReviewCardProps {
  review: DoctorReviewItem;
}

export function PatientReviewCard({ review }: PatientReviewCardProps) {
  const safeRating = Math.min(5, Math.max(0, Math.round(review.rating)));
  const initials = getInitials(review.patientName);

  return (
    <article className="space-y-3 rounded-xl border border-border/80 bg-background/50 p-4 dark:bg-surface-elevated/30">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-10 shrink-0 border border-border">
            {review.patientAvatar ? (
              <AvatarImage
                src={review.patientAvatar}
                alt={`${review.patientName} avatar`}
              />
            ) : null}
            <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-sm font-semibold text-foreground">
                {review.patientName}
              </p>

              {review.isVerifiedConsultation ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-primary">
                  <BadgeCheck className="size-3" aria-hidden="true" />
                  <span>Verified Consultation</span>
                </span>
              ) : null}
            </div>

            <time
              dateTime={review.createdAt}
              className="text-xs text-muted-foreground"
            >
              {formatDate(review.createdAt)}
            </time>
          </div>
        </div>

        <div
          aria-label={`Rated ${safeRating} out of 5 stars`}
          className="flex items-center gap-0.5 pt-0.5"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={cn(
                "size-3.5",
                index < safeRating
                  ? "fill-rating text-rating"
                  : "text-muted-foreground/35"
              )}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
        {review.comment}
      </p>
    </article>
  );
}
