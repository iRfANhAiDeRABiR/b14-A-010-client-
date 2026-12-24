"use client";

import * as React from "react";
import { BadgeCheck, Quote, Star } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { PublicTestimonial } from "@/features/homepage/types/homepage.types";
import { cn } from "@/lib/utils";
import { formatDate, getInitials } from "@/utils";

const COMMENT_PREVIEW_LENGTH = 180;

export interface TestimonialCardProps {
  testimonial: PublicTestimonial;
  className?: string;
}

export function TestimonialCard({
  testimonial,
  className,
}: TestimonialCardProps) {
  const [expanded, setExpanded] = React.useState(false);

  const isLongComment = testimonial.comment.length > COMMENT_PREVIEW_LENGTH;
  const displayedComment =
    isLongComment && !expanded
      ? `${testimonial.comment.slice(0, COMMENT_PREVIEW_LENGTH).trimEnd()}...`
      : testimonial.comment;

  const formattedDate = testimonial.createdAt
    ? formatDate(testimonial.createdAt, { fallback: "" })
    : "";

  const clampedRating = Math.min(5, Math.max(1, Math.round(testimonial.rating)));

  return (
    <article
      className={cn(
        "flex h-full flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-6 shadow-2xs transition-colors duration-200 hover:border-primary/30",
        className
      )}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-primary"
          >
            <Quote className="size-4" />
          </span>

          <div
            aria-label={`Rated ${clampedRating} out of 5 stars`}
            className="inline-flex items-center gap-0.5"
          >
            {Array.from({ length: 5 }).map((_, starIndex) => (
              <Star
                key={`star-${testimonial.id}-${starIndex}`}
                aria-hidden="true"
                className={cn(
                  "size-4",
                  starIndex < clampedRating
                    ? "fill-rating text-rating"
                    : "text-muted-foreground/30"
                )}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <blockquote className="text-sm leading-relaxed text-foreground/90 sm:text-[0.9375rem]">
            &ldquo;{displayedComment}&rdquo;
          </blockquote>

          {isLongComment ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="text-xs font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="default">
            {testimonial.avatar ? (
              <AvatarImage
                src={testimonial.avatar}
                alt={testimonial.displayName}
              />
            ) : null}
            <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
              {getInitials(testimonial.displayName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {testimonial.displayName}
            </p>
            {testimonial.department ? (
              <p className="truncate text-xs text-muted-foreground">
                {testimonial.department} Consultation
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          {testimonial.verifiedConsultation ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
              <BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Verified</span>
            </span>
          ) : null}
          {formattedDate ? (
            <time
              dateTime={testimonial.createdAt ?? undefined}
              className="text-[11px] text-muted-foreground"
            >
              {formattedDate}
            </time>
          ) : null}
        </div>
      </div>
    </article>
  );
}
