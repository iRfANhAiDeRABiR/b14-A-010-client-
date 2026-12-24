import { CalendarDays, Clock, Hospital, MapPin, Video } from "lucide-react";

import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
  getSlotDurationMinutes,
} from "@/features/appointments/utils/availability.utils";
import { formatCurrency } from "@/utils";

export interface AppointmentFeeSummaryProps {
  doctorName: string;
  selectedDate: string;
  selectedSlot: AppointmentSlot;
  clinicName?: string;
  clinicCity?: string;
}

export function AppointmentFeeSummary({
  doctorName,
  selectedDate,
  selectedSlot,
  clinicName,
  clinicCity,
}: AppointmentFeeSummaryProps) {
  const durationMinutes = getSlotDurationMinutes(selectedSlot);
  const timeRange = formatSlotTimeRange(selectedSlot);
  const displayClinic = selectedSlot.clinicName || clinicName;
  const locationText =
    displayClinic && clinicCity
      ? `${displayClinic}, ${clinicCity}`
      : (displayClinic ?? clinicCity);

  return (
    <div
      aria-label="Selected appointment summary"
      className="space-y-3 rounded-xl border border-primary/25 bg-accent/45 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold tracking-wide text-primary uppercase">
          Appointment Summary
        </h3>
        <span className="truncate text-xs font-medium text-muted-foreground">
          {doctorName}
        </span>
      </div>

      <dl className="space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            {selectedSlot.consultationMode === "Online" ? (
              <Video className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Hospital className="size-3.5 text-primary" aria-hidden="true" />
            )}
            <span>Consultation Type</span>
          </dt>
          <dd className="font-semibold text-foreground">
            {selectedSlot.consultationMode}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
            <span>Date</span>
          </dt>
          <dd className="text-right font-semibold text-foreground">
            {formatDhakaDateHeading(selectedDate)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="size-3.5 text-primary" aria-hidden="true" />
            <span>Time</span>
          </dt>
          <dd className="font-semibold text-foreground">{timeRange}</dd>
        </div>

        {durationMinutes > 0 ? (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Duration</dt>
            <dd className="font-medium text-foreground">
              {durationMinutes} minutes
            </dd>
          </div>
        ) : null}

        {selectedSlot.consultationMode === "In-Person" && locationText ? (
          <div className="flex items-start justify-between gap-2">
            <dt className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
              <span>Clinic</span>
            </dt>
            <dd className="text-right font-medium text-foreground">
              {locationText}
            </dd>
          </div>
        ) : null}

        <div className="flex items-baseline justify-between gap-2 border-t border-border/70 pt-2.5">
          <dt className="text-xs font-semibold text-foreground">
            Consultation Fee
          </dt>
          <dd className="text-base font-bold tracking-tight text-foreground">
            {formatCurrency(selectedSlot.consultationFee)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
