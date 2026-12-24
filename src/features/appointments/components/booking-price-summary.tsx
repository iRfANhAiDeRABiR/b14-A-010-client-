"use client";

import {
  CalendarDays,
  Clock,
  Hospital,
  ShieldCheck,
  Video,
} from "lucide-react";

import { formatDoctorFee } from "@/components/doctors/doctor-display.utils";
import { Separator } from "@/components/ui/separator";
import { BookingDoctorSummary } from "@/features/appointments/components/booking-doctor-summary";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
  getSlotDurationMinutes,
} from "@/features/appointments/utils/availability.utils";
import type { DoctorDetail } from "@/features/doctors/types/doctor.types";
import type { ConsultationMode } from "@/types";
import { formatCurrency } from "@/utils";

export interface BookingPriceSummaryProps {
  doctor: DoctorDetail;
  consultationMode: ConsultationMode;
  selectedDate: string;
  selectedSlot: AppointmentSlot | null;
  authoritativeFee?: number | null;
  footerSlot?: React.ReactNode;
}

export function BookingPriceSummary({
  doctor,
  consultationMode,
  selectedDate,
  selectedSlot,
  authoritativeFee,
  footerSlot,
}: BookingPriceSummaryProps) {
  const baseFee = formatDoctorFee(
    doctor.consultationFee,
    doctor.feeVariesBySlot
  );

  const feeAmount =
    typeof authoritativeFee === "number"
      ? authoritativeFee
      : selectedSlot
        ? selectedSlot.consultationFee
        : null;

  const feeLabel =
    feeAmount !== null ? formatCurrency(feeAmount) : baseFee.label;
  const durationMinutes = selectedSlot
    ? getSlotDurationMinutes(selectedSlot)
    : 0;

  return (
    <aside
      aria-label="Appointment summary"
      className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:sticky lg:top-24"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Appointment Summary
        </h2>
        <span className="text-[11px] font-medium text-muted-foreground">
          Asia/Dhaka
        </span>
      </div>

      <BookingDoctorSummary
        name={doctor.fullName}
        departmentName={doctor.department.name}
        profileImage={doctor.profileImage}
        qualifications={doctor.qualifications}
        clinicName={selectedSlot?.clinicName ?? doctor.clinic.name}
        clinicCity={doctor.clinic.city}
        isVerified={doctor.isVerified}
      />

      <Separator />

      <dl className="space-y-2.5 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            {consultationMode === "Online" ? (
              <Video className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Hospital className="size-3.5 text-primary" aria-hidden="true" />
            )}
            <span>Consultation Type</span>
          </dt>
          <dd className="font-semibold text-foreground">{consultationMode}</dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
            <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
            <span>Date</span>
          </dt>
          <dd className="text-right font-semibold text-foreground">
            {formatDhakaDateHeading(selectedDate)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="size-3.5 text-primary" aria-hidden="true" />
            <span>Time</span>
          </dt>
          <dd className="font-semibold text-foreground">
            {selectedSlot ? formatSlotTimeRange(selectedSlot) : "Select a slot"}
          </dd>
        </div>

        {durationMinutes > 0 ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Duration</dt>
            <dd className="font-medium text-foreground">
              {durationMinutes} minutes
            </dd>
          </div>
        ) : null}
      </dl>

      <Separator />

      <dl className="space-y-2 text-sm">
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <dt>Consultation Fee</dt>
          <dd className="font-medium text-foreground">{feeLabel}</dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 pt-1">
          <dt className="font-heading text-sm font-semibold text-foreground">
            Total Amount
          </dt>
          <dd className="font-heading text-lg font-bold tracking-tight text-foreground">
            {feeLabel}
          </dd>
        </div>
      </dl>

      {footerSlot}

      <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Final availability and consultation fee are verified by the CareSync
          server when reserving your slot.
        </span>
      </p>
    </aside>
  );
}
