"use client";

import * as React from "react";
import type { Control, FieldErrors } from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";
import {
  CalendarDays,
  CreditCard,
  Edit3,
  FileText,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { BookingFormValues } from "@/features/appointments/schemas/booking.schema";
import type { BookingStepIndex } from "@/features/appointments/types/appointment.types";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
  getSlotDurationMinutes,
} from "@/features/appointments/utils/availability.utils";
import type { DoctorDetail } from "@/features/doctors/types/doctor.types";
import type { UserProfile } from "@/features/profile/types/profile.types";
import { formatCurrency } from "@/utils";

export interface AppointmentReviewStepProps {
  doctor: DoctorDetail;
  selectedSlot: AppointmentSlot;
  selectedDate: string;
  profile: UserProfile | null;
  control: Control<BookingFormValues>;
  errors: FieldErrors<BookingFormValues>;
  onEditStep: (step: BookingStepIndex) => void;
  disabled?: boolean;
}

export function AppointmentReviewStep({
  doctor,
  selectedSlot,
  selectedDate,
  profile,
  control,
  errors,
  onEditStep,
  disabled = false,
}: AppointmentReviewStepProps) {
  const symptoms = useWatch({ control, name: "symptoms" }) ?? "";
  const medicalHistory = useWatch({ control, name: "medicalHistory" }) ?? "";
  const [showFullHistory, setShowFullHistory] = React.useState(false);

  const durationMinutes = getSlotDurationMinutes(selectedSlot);
  const clinicName = selectedSlot.clinicName ?? doctor.clinic.name;
  const clinicAddress = selectedSlot.clinicAddress ?? doctor.clinic.address;
  const trimmedHistory = medicalHistory.trim();
  const isLongHistory = trimmedHistory.length > 220;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
          Review Your Appointment
        </h2>
        <p className="text-sm text-muted-foreground">
          Please check your appointment details carefully before reserving your
          consultation slot.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Group 01: Doctor Information */}
        <section className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-foreground uppercase">
              <Stethoscope className="size-4 text-primary" aria-hidden="true" />
              <span>Doctor Information</span>
            </h3>
          </div>
          <dl className="space-y-2 text-xs sm:text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Specialist</dt>
              <dd className="font-semibold text-foreground">{doctor.fullName}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Department</dt>
              <dd className="font-medium text-foreground">
                {doctor.department.name}
              </dd>
            </div>
            {doctor.qualifications.length > 0 ? (
              <div>
                <dt className="text-xs text-muted-foreground">Qualifications</dt>
                <dd className="font-medium text-foreground">
                  {doctor.qualifications.join(", ")}
                </dd>
              </div>
            ) : null}
            {clinicName ? (
              <div>
                <dt className="text-xs text-muted-foreground">Clinic</dt>
                <dd className="font-medium text-foreground">
                  {clinicName}
                  {doctor.clinic.city ? `, ${doctor.clinic.city}` : ""}
                </dd>
              </div>
            ) : null}
          </dl>
        </section>

        {/* Group 02: Consultation Details */}
        <section className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-foreground uppercase">
              <CalendarDays className="size-4 text-primary" aria-hidden="true" />
              <span>Consultation Details</span>
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={() => onEditStep(0)}
              className="h-7 gap-1 px-2 text-xs text-primary"
            >
              <Edit3 className="size-3.5" aria-hidden="true" />
              <span>Edit</span>
            </Button>
          </div>
          <dl className="space-y-2 text-xs sm:text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Mode</dt>
              <dd className="font-semibold text-foreground">
                {selectedSlot.consultationMode} Consultation
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Date</dt>
              <dd className="font-semibold text-foreground">
                {formatDhakaDateHeading(selectedDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Time (Asia/Dhaka)</dt>
              <dd className="font-semibold text-foreground">
                {formatSlotTimeRange(selectedSlot)}
                {durationMinutes > 0 ? ` (${durationMinutes} min)` : ""}
              </dd>
            </div>
            {selectedSlot.consultationMode === "In-Person" && clinicAddress ? (
              <div>
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd className="font-medium text-foreground">{clinicAddress}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        {/* Group 03: Patient Information */}
        <section className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-foreground uppercase">
              <UserRound className="size-4 text-primary" aria-hidden="true" />
              <span>Patient Information</span>
            </h3>
          </div>
          <dl className="space-y-2 text-xs sm:text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Name</dt>
              <dd className="font-semibold text-foreground">
                {profile?.name ?? "Authenticated Patient"}
              </dd>
            </div>
            {profile?.email ? (
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="break-all font-medium text-foreground">
                  {profile.email}
                </dd>
              </div>
            ) : null}
            {profile?.phone ? (
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="font-medium text-foreground">{profile.phone}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        {/* Group 05: Payment Summary */}
        <section className="space-y-3 rounded-xl border border-primary/25 bg-accent/45 p-4">
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
            <CreditCard className="size-4" aria-hidden="true" />
            <span>Payment Summary</span>
          </h3>
          <dl className="space-y-2 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Consultation Fee</dt>
              <dd className="font-medium text-foreground">
                {formatCurrency(selectedSlot.consultationFee)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 border-t border-border/70 pt-2">
              <dt className="font-heading font-semibold text-foreground">
                Total Amount
              </dt>
              <dd className="font-heading text-lg font-bold text-foreground">
                {formatCurrency(selectedSlot.consultationFee)}
              </dd>
            </div>
          </dl>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Reserving this slot places a temporary hold. Payment is required to
            confirm the appointment.
          </p>
        </section>
      </div>

      {/* Group 04: Consultation Notes */}
      <section className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-foreground uppercase">
            <FileText className="size-4 text-primary" aria-hidden="true" />
            <span>Consultation Information</span>
          </h3>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={() => onEditStep(1)}
            className="h-7 gap-1 px-2 text-xs text-primary"
          >
            <Edit3 className="size-3.5" aria-hidden="true" />
            <span>Edit</span>
          </Button>
        </div>

        <div className="space-y-3 text-sm">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Reason for Consultation
            </p>
            <p className="mt-1 whitespace-pre-wrap leading-relaxed text-foreground">
              {symptoms.trim()}
            </p>
          </div>

          {trimmedHistory ? (
            <div className="border-t border-border/70 pt-3">
              <p className="text-xs font-medium text-muted-foreground">
                Relevant Medical History
              </p>
              <p className="mt-1 whitespace-pre-wrap leading-relaxed text-foreground">
                {isLongHistory && !showFullHistory
                  ? `${trimmedHistory.slice(0, 220)}…`
                  : trimmedHistory}
              </p>
              {isLongHistory ? (
                <button
                  type="button"
                  onClick={() => setShowFullHistory((prev) => !prev)}
                  className="mt-1 text-xs font-semibold text-primary hover:underline"
                >
                  {showFullHistory ? "Show less" : "Show full history"}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {/* Mandatory Review Confirmation Checkbox */}
      <div className="space-y-2 rounded-xl border border-border bg-card p-4">
        <Controller
          control={control}
          name="confirmationAccepted"
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground">
              <Checkbox
                id="booking-confirmation-checkbox"
                checked={field.value}
                disabled={disabled}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                className="mt-1"
              />
              <span>
                I have reviewed my appointment details and understand that
                payment is required to confirm the booking.
              </span>
            </label>
          )}
        />
        {errors.confirmationAccepted ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.confirmationAccepted.message}
          </p>
        ) : null}
      </div>
    </div>
  );
}
