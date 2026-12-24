"use client";

import { Hospital, Star, Video } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { OperatorFeedbackItem } from "@/features/analytics/types/analytics.types";
import { formatDate, getInitials } from "@/utils";

export interface FeedbackCardProps {
  feedback: OperatorFeedbackItem;
}

export function FeedbackCard({ feedback }: FeedbackCardProps) {
  const commentText = feedback.comment?.trim() ?? "";

  return (
    <article className="space-y-2.5 rounded-xl border border-border bg-background/60 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Avatar className="size-8 shrink-0 border border-border">
            {feedback.patientImage ? (
              <AvatarImage
                src={feedback.patientImage}
                alt={feedback.patientName}
              />
            ) : null}
            <AvatarFallback className="bg-accent text-[11px] font-semibold text-primary">
              {getInitials(feedback.patientName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {feedback.patientName}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Reviewed on {formatDate(feedback.reviewedAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {feedback.consultationMode ? (
            <Badge variant="outline" className="gap-1 text-[11px]">
              {feedback.consultationMode === "Online" ? (
                <Video className="size-3 text-primary" aria-hidden="true" />
              ) : (
                <Hospital className="size-3 text-primary" aria-hidden="true" />
              )}
              <span>{feedback.consultationMode}</span>
            </Badge>
          ) : null}

          <span
            aria-label={`Rated ${feedback.rating} out of 5`}
            className="inline-flex items-center gap-1 rounded-full border border-warning-border/60 bg-warning-subtle/50 px-2 py-0.5 text-xs font-semibold text-foreground tabular-nums"
          >
            <Star
              className="size-3 fill-rating text-rating"
              aria-hidden="true"
            />
            <span>{feedback.rating.toFixed(1)}</span>
          </span>
        </div>
      </div>

      {commentText ? (
        <p className="text-xs leading-relaxed whitespace-pre-wrap break-words text-foreground">
          {commentText}
        </p>
      ) : (
        <p className="text-xs italic text-muted-foreground">
          Rating submitted without additional written remarks.
        </p>
      )}
    </article>
  );
}
