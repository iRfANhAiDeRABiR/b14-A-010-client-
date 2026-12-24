"use client";

import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageSquareHeart } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { StarRatingInput } from "@/features/reviews/components/star-rating-input";
import { useSubmitReview } from "@/features/reviews/hooks/use-submit-review";
import {
  REVIEW_FIELD_LIMITS,
  reviewFormSchema,
  type ReviewFormValues,
} from "@/features/reviews/schemas/review.schema";

export interface ReviewFormPanelProps {
  appointment: AppointmentRecord;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ReviewFormPanel({
  appointment,
  onSuccess,
  onCancel,
}: ReviewFormPanelProps) {
  const { mutateAsync: submitReview, isPending } = useSubmitReview();
  const commentLabelId = React.useId();
  const ratingLabelId = React.useId();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 0,
      comment: "",
    },
  });

  const commentValue = useWatch({
    control,
    name: "comment",
    defaultValue: "",
  });

  const remainingChars =
    REVIEW_FIELD_LIMITS.COMMENT_MAX - (commentValue?.trim().length ?? 0);

  const onSubmit = async (values: ReviewFormValues) => {
    const trimmedComment = values.comment?.trim();
    try {
      await submitReview({
        appointmentId: appointment.id,
        doctorId: appointment.doctor.id,
        payload: {
          rating: values.rating,
          ...(trimmedComment ? { comment: trimmedComment } : {}),
        },
      });
      onSuccess?.();
    } catch {
      // Error toast and 409 handling are managed in useSubmitReview
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label id={ratingLabelId} className="text-sm font-medium text-foreground">
          Overall Consultation Rating <span className="text-destructive">*</span>
        </Label>

        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <StarRatingInput
              value={field.value ?? 0}
              onChange={(rating) => field.onChange(rating)}
              disabled={isPending}
              labelId={ratingLabelId}
            />
          )}
        />

        {errors.rating?.message ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.rating.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={commentLabelId} className="text-sm font-medium">
            Written Feedback <span className="text-muted-foreground">(Optional)</span>
          </Label>
          <span
            className={`text-xs ${
              remainingChars < 0 ? "font-medium text-destructive" : "text-muted-foreground"
            }`}
          >
            {remainingChars} characters left
          </span>
        </div>

        <Textarea
          id={commentLabelId}
          rows={4}
          placeholder={`Share how your consultation with ${appointment.doctor.name} went...`}
          disabled={isPending}
          aria-invalid={Boolean(errors.comment)}
          {...register("comment")}
        />

        {errors.comment?.message ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.comment.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
          >
            Cancel
          </Button>
        ) : null}

        <Button type="submit" disabled={isPending} className="gap-1.5">
          <MessageSquareHeart className="size-4" aria-hidden="true" />
          <span>{isPending ? "Submitting..." : "Submit Review"}</span>
        </Button>
      </div>
    </form>
  );
}

export interface ReviewDialogProps {
  appointment: AppointmentRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReviewDialog({
  appointment,
  open,
  onOpenChange,
}: ReviewDialogProps) {
  if (!appointment) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Rate Your Consultation</DialogTitle>
          <DialogDescription>
            Share feedback for {appointment.doctor.name} (
            {appointment.appointmentReference}). Verified patient reviews help
            other patients choose specialists confidently.
          </DialogDescription>
        </DialogHeader>

        <ReviewFormPanel
          appointment={appointment}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
