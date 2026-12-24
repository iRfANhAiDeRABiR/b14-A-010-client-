"use client";

import Link from "next/link";
import {
  CalendarDays,
  Clock,
  Hospital,
  MapPin,
  ShieldCheck,
  Video,
} from "lucide-react";

import { DoctorImage } from "@/components/doctors/doctor-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ROUTE_HELPERS } from "@/constants/routes";
import { AppointmentActions } from "@/features/appointments/components/appointment-actions";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import { formatCurrency } from "@/utils";

export interface AppointmentCardProps {
  appointment: AppointmentRecord;
  isJoining?: boolean;
  onJoinConsultation?: (appointmentId: string) => void;
  onRequestCancel?: (appointment: AppointmentRecord) => void;
  onRequestReview?: (appointment: AppointmentRecord) => void;
}

export function AppointmentCard({
  appointment,
  isJoining = false,
  onJoinConsultation,
  onRequestCancel,
  onRequestReview,
}: AppointmentCardProps) {
  const slotDate = getSlotDateInDhaka(appointment.startAt);
  const actions = getAppointmentActions(appointment);
  const detailHref = ROUTE_HELPERS.patientAppointmentDetails(appointment.id);

  return (
    <article className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-medium text-muted-foreground">
          {appointment.appointmentReference}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={appointment.appointmentStatus} />
          <StatusBadge status={appointment.paymentStatus} />
          {actions.isExpiredPending ? (
            <Badge
              variant="outline"
              className="border-destructive-border bg-destructive-subtle/40 text-[11px] text-destructive"
            >
              Hold Expired
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="flex items-start gap-3.5">
        <div className="w-16 shrink-0 overflow-hidden rounded-xl border border-border">
          <DoctorImage
            src={appointment.doctor.profileImage}
            alt={appointment.doctor.name}
            name={appointment.doctor.name}
            className="aspect-square"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5">
            <Link
              href={detailHref}
              className="font-heading text-base font-semibold text-foreground hover:text-primary hover:underline"
            >
              {appointment.doctor.name}
            </Link>
            {appointment.doctor.isVerified ? (
              <ShieldCheck
                className="size-4 shrink-0 text-primary"
                aria-label="Verified Specialist"
              />
            ) : null}
          </div>

          {appointment.doctor.departmentName ? (
            <p className="text-xs font-medium text-primary">
              {appointment.doctor.departmentName}
            </p>
          ) : null}

          <p className="text-sm font-semibold text-foreground">
            {formatCurrency(appointment.consultationFee)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 rounded-xl bg-muted/35 p-3 text-xs text-muted-foreground sm:grid-cols-2">
        {slotDate ? (
          <p className="flex items-center gap-1.5 text-foreground">
            <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
            <span>{formatDhakaDateHeading(slotDate)}</span>
          </p>
        ) : null}
        <p className="flex items-center gap-1.5 text-foreground">
          <Clock className="size-3.5 text-primary" aria-hidden="true" />
          <span>
            {formatSlotTimeRange({
              startAt: appointment.startAt,
              endAt: appointment.endAt,
            })}
          </span>
        </p>
        <p className="flex items-center gap-1.5">
          {appointment.consultationMode === "Online" ? (
            <Video className="size-3.5 text-primary" aria-hidden="true" />
          ) : (
            <Hospital className="size-3.5 text-primary" aria-hidden="true" />
          )}
          <span>{appointment.consultationMode} Consultation</span>
        </p>
        {(appointment.clinicName ?? appointment.doctor.clinicName) ? (
          <p className="flex items-center gap-1.5">
            <MapPin className="size-3.5 text-primary" aria-hidden="true" />
            <span className="truncate">
              {appointment.clinicName ?? appointment.doctor.clinicName}
            </span>
          </p>
        ) : null}
      </div>

      <Separator />

      <AppointmentActions
        appointment={appointment}
        isJoining={isJoining}
        onJoinConsultation={onJoinConsultation}
        onRequestCancel={onRequestCancel}
        onRequestReview={onRequestReview}
      />
    </article>
  );
}
