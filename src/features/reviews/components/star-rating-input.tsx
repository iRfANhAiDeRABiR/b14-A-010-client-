"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { RATING_LABELS } from "@/features/reviews/schemas/review.schema";
import { cn } from "@/lib/utils";

export interface StarRatingInputProps {
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
  labelId?: string;
}

const STARS = [1, 2, 3, 4, 5] as const;

export function StarRatingInput({
  value,
  onChange,
  disabled = false,
  labelId,
}: StarRatingInputProps) {
  const [hoveredStar, setHoveredStar] = React.useState<number | null>(null);
  const displayRating = hoveredStar ?? value;

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    star: number
  ) => {
    if (disabled) {
      return;
    }

    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      onChange(Math.min(5, star + 1));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      onChange(Math.max(1, star - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      onChange(1);
    } else if (event.key === "End") {
      event.preventDefault();
      onChange(5);
    }
  };

  return (
    <div className="space-y-2">
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : "Consultation rating"}
        className="flex flex-wrap items-center gap-1.5"
        onMouseLeave={() => setHoveredStar(null)}
      >
        {STARS.map((star) => {
          const isFilled = star <= displayRating;
          const isSelected = star === value;

          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${star} ${star === 1 ? "star" : "stars"} - ${RATING_LABELS[star]}`}
              disabled={disabled}
              tabIndex={isSelected || (value === 0 && star === 1) ? 0 : -1}
              onMouseEnter={() => setHoveredStar(star)}
              onClick={() => onChange(star)}
              onKeyDown={(event) => handleKeyDown(event, star)}
              className={cn(
                "inline-flex size-10 items-center justify-center rounded-xl border transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-60",
                isFilled
                  ? "border-warning-border bg-warning-subtle/70 text-warning"
                  : "border-border bg-card text-muted-foreground hover:border-warning-border/70 hover:text-warning"
              )}
            >
              <Star
                className={cn("size-5", isFilled ? "fill-current" : "")}
                aria-hidden="true"
              />
            </button>
          );
        })}

        {displayRating >= 1 && RATING_LABELS[displayRating] ? (
          <span className="ml-2 text-sm font-medium text-foreground">
            {RATING_LABELS[displayRating]} ({displayRating}/5)
          </span>
        ) : (
          <span className="ml-2 text-xs text-muted-foreground">
            Select 1 to 5 stars
          </span>
        )}
      </div>
    </div>
  );
}
