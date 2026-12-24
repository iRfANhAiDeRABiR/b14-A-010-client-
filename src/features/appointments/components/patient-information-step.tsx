"use client";

import * as React from "react";
import Link from "next/link";
import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { useWatch } from "react-hook-form";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Edit3,
  Mail,
  Phone,
  Shield,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { BOOKING_FIELD_LIMITS } from "@/constants/appointment";
import { PRIVATE_ROUTES } from "@/constants/routes";
import type { BookingFormValues } from "@/features/appointments/schemas/booking.schema";
import type { UserProfile } from "@/features/profile/types/profile.types";
import { cn } from "@/lib/utils";
import { getInitials } from "@/utils";

export interface PatientInformationStepProps {
  profile: UserProfile | null;
  isLoadingProfile: boolean;
  register: UseFormRegister<BookingFormValues>;
  control: Control<BookingFormValues>;
  errors: FieldErrors<BookingFormValues>;
  disabled?: boolean;
}

export function PatientInformationStep({
  profile,
  isLoadingProfile,
  register,
  control,
  errors,
  disabled = false,
}: PatientInformationStepProps) {
  const symptomsValue = useWatch({ control, name: "symptoms" }) ?? "";
  const historyValue = useWatch({ control, name: "medicalHistory" }) ?? "";

  const [historyExpanded, setHistoryExpanded] = React.useState(
    () => historyValue.trim().length > 0
  );

  const symptomsLength = symptomsValue.trim().length;
  const historyLength = historyValue.trim().length;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
          Patient Information
        </h2>
        <p className="text-sm text-muted-foreground">
          Review your contact details and provide relevant information for your
          consultation.
        </p>
      </div>

      {/* Authenticated Patient Identity Card (Read-only) */}
      <div className="rounded-xl border border-border bg-muted/25 p-4">
        {isLoadingProfile ? (
          <div className="flex items-center gap-3.5">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3.5 w-56" />
            </div>
          </div>
        ) : profile ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3.5">
              <Avatar className="size-12 border border-border">
                {profile.profileImage ? (
                  <AvatarImage
                    src={profile.profileImage}
                    alt={`Avatar of ${profile.name}`}
                  />
                ) : null}
                <AvatarFallback className="bg-accent text-sm font-semibold text-primary">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 space-y-1">
                <p className="truncate font-heading text-sm font-semibold text-foreground sm:text-base">
                  {profile.name}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5 text-primary" aria-hidden="true" />
                    <span className="truncate">{profile.email}</span>
                  </span>
                  {profile.phone ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                      <span>{profile.phone}</span>
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="shrink-0 gap-1.5 bg-card"
            >
              <Link href={PRIVATE_ROUTES.PROFILE}>
                <Edit3 className="size-3.5" aria-hidden="true" />
                <span>Edit Profile</span>
              </Link>
            </Button>
          </div>
        ) : null}
      </div>

      {/* Reason for Consultation / Symptoms */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor="booking-symptoms">
            Reason for Consultation <span className="text-destructive">*</span>
          </Label>
          <span
            className={cn(
              "text-xs font-medium",
              symptomsLength > BOOKING_FIELD_LIMITS.SYMPTOMS_MAX
                ? "text-destructive"
                : "text-muted-foreground"
            )}
          >
            {symptomsLength} / {BOOKING_FIELD_LIMITS.SYMPTOMS_MAX}
          </span>
        </div>

        <p id="booking-symptoms-hint" className="text-xs text-muted-foreground">
          Briefly describe the concern you would like to discuss with your
          doctor. English or Bangla text is supported.
        </p>

        <Textarea
          id="booking-symptoms"
          rows={5}
          disabled={disabled}
          placeholder="Describe your symptoms or the reason for your appointment."
          aria-invalid={Boolean(errors.symptoms)}
          aria-describedby={
            errors.symptoms
              ? "booking-symptoms-error booking-symptoms-hint"
              : "booking-symptoms-hint"
          }
          className="min-h-[128px] resize-y"
          {...register("symptoms")}
        />

        {errors.symptoms ? (
          <p
            id="booking-symptoms-error"
            role="alert"
            className="text-xs font-medium text-destructive"
          >
            {errors.symptoms.message}
          </p>
        ) : null}
      </div>

      {/* Optional Expandable Relevant Medical History */}
      <div className="rounded-xl border border-border bg-card">
        <button
          type="button"
          aria-expanded={historyExpanded}
          aria-controls="booking-medical-history-panel"
          onClick={() => setHistoryExpanded((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/35"
        >
          <div className="space-y-0.5">
            <span className="text-sm font-semibold text-foreground">
              Relevant Medical History{" "}
              <span className="text-xs font-normal text-muted-foreground">
                (Optional)
              </span>
            </span>
            <p className="text-xs text-muted-foreground">
              Include relevant existing conditions, allergies, or current
              medications you want your doctor to know.
            </p>
          </div>
          {historyExpanded ? (
            <ChevronUp
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          ) : (
            <ChevronDown
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          )}
        </button>

        {historyExpanded ? (
          <div
            id="booking-medical-history-panel"
            className="space-y-2 border-t border-border/70 px-4 py-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <Label htmlFor="booking-medical-history">
                Relevant Medical History
              </Label>
              <span
                className={cn(
                  "text-xs font-medium",
                  historyLength > BOOKING_FIELD_LIMITS.MEDICAL_HISTORY_MAX
                    ? "text-destructive"
                    : "text-muted-foreground"
                )}
              >
                {historyLength} / {BOOKING_FIELD_LIMITS.MEDICAL_HISTORY_MAX}
              </span>
            </div>

            <Textarea
              id="booking-medical-history"
              rows={4}
              disabled={disabled}
              placeholder="Share any relevant medical history you would like to discuss."
              aria-invalid={Boolean(errors.medicalHistory)}
              aria-describedby={
                errors.medicalHistory
                  ? "booking-medical-history-error"
                  : undefined
              }
              className="min-h-[110px] resize-y"
              {...register("medicalHistory")}
            />

            {errors.medicalHistory ? (
              <p
                id="booking-medical-history-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.medicalHistory.message}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Subtle Privacy & Emergency Guidance */}
      <div className="space-y-2.5">
        <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-accent/45 px-4 py-3 text-xs leading-relaxed text-foreground">
          <Shield
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>
            Your consultation information is intended for the healthcare
            professional assigned to your appointment.
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/30 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          <AlertCircle
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <p>
            This booking service is not intended for medical emergencies. For
            urgent medical help, contact local emergency services.
          </p>
        </div>
      </div>
    </div>
  );
}
