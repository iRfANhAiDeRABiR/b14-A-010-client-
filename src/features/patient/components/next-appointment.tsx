"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  CreditCard,
  Hospital,
  MapPin,
  Search,
  ShieldCheck,
  Video,
} from "lucide-react";

import { DoctorImage } from "@/components/doctors/doctor-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { useAppointmentMeeting } from "@/features/appointments/hooks/use-appointment-meeting";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import { buildSafeDirectionsUrl } from "@/features/clinics/utils/clinic.utils";
import { formatCurrency } from "@/utils";

export interface NextAppointmentProps {
  appointment: AppointmentRecord | null;
}

export function NextAppointment({ appointment }: NextAppointmentProps) {
  const { mutate: openMeeting, isPending: isOpeningMeeting } =
    useAppointmentMeeting();

  if (!appointment) {
    return (
      <section
        aria-label="Next appointment"
        className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-border bg-card p-6 sm:flex-row sm:items-center"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
            <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
            <span>Next Consultation</span>
          </div>
          <h2 className="font-heading text-lg font-semibold text-foreground">
            No upcoming appointment scheduled
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            Browse verified CareSync specialists by department, compare transparent
            consultation fees, and reserve an online or in-person slot.
          </p>
        </div>

        <Button asChild size="sm" className="shrink-0 gap-1.5">
          <Link href={PUBLIC_ROUTES.DOCTORS}>
            <Search className="size-4" aria-hidden="true" />
            <span>Browse Specialists</span>
          </Link>
        </Button>
      </section>
    );
  }

  const slotDate = getSlotDateInDhaka(appointment.startAt);
  const actions = getAppointmentActions(appointment);
  const detailHref = ROUTE_HELPERS.patientAppointmentDetails(appointment.id);
  const directionsUrl = actions.canViewDirections
    ? buildSafeDirectionsUrl({
        name:
          (appointment.clinicName ?? appointment.doctor.clinicName) || undefined,
        address:
          (appointment.clinicAddress ?? appointment.doctor.clinicAddress) ||
          undefined,
        city:
          (appointment.clinicCity ?? appointment.doctor.clinicCity) || undefined,
        coordinates:
          appointment.clinicCoordinates ?? appointment.doctor.clinicCoordinates,
      })
    : null;

  return (
    <section
      aria-label="Next appointment spotlight"
      className="overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-accent/45 px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="bg-primary text-primary-foreground">
            Next Appointment
          </Badge>
          <span className="font-mono text-xs font-medium text-muted-foreground">
            Ref: {appointment.appointmentReference}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={appointment.appointmentStatus} />
          <StatusBadge status={appointment.paymentStatus} />
        </div>
      </div>

      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="w-20 shrink-0 overflow-hidden rounded-xl border border-border">
            <DoctorImage
              src={appointment.doctor.profileImage}
              alt={appointment.doctor.name}
              name={appointment.doctor.name}
              className="aspect-square"
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                {appointment.doctor.name}
              </h2>
              {appointment.doctor.isVerified ? (
                <ShieldCheck
                  className="size-4 shrink-0 text-primary"
                  aria-label="Verified Specialist"
                />
              ) : null}
            </div>

            {appointment.doctor.departmentName ? (
              <p className="text-sm font-medium text-primary">
                {appointment.doctor.departmentName}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-muted-foreground">
              {slotDate ? (
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
                  <span className="font-medium">
                    {formatDhakaDateHeading(slotDate)}
                  </span>
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <Clock className="size-3.5 text-primary" aria-hidden="true" />
                <span className="font-medium">
                  {formatSlotTimeRange({
                    startAt: appointment.startAt,
                    endAt: appointment.endAt,
                  })}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                {appointment.consultationMode === "Online" ? (
                  <Video className="size-3.5 text-primary" aria-hidden="true" />
                ) : (
                  <Hospital className="size-3.5 text-primary" aria-hidden="true" />
                )}
                <span>{appointment.consultationMode}</span>
              </span>
              {(appointment.clinicName ?? appointment.doctor.clinicName) ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                  <span>
                    {appointment.clinicName ?? appointment.doctor.clinicName}
                  </span>
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-2.5 sm:items-end">
          <p className="text-xs text-muted-foreground">
            Fee:{" "}
            <span className="font-semibold text-foreground">
              {formatCurrency(appointment.consultationFee)}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {actions.canCompletePayment ? (
              <Button asChild size="sm" className="gap-1.5">
                <Link href={ROUTE_HELPERS.checkoutAppointment(appointment.id)}>
                  <CreditCard className="size-3.5" aria-hidden="true" />
                  <span>Complete Payment</span>
                </Link>
              </Button>
            ) : null}

            {actions.canJoinConsultation ? (
              <Button
                type="button"
                size="sm"
                className="gap-1.5"
                disabled={isOpeningMeeting}
                onClick={() => openMeeting(appointment.id)}
              >
                <Video className="size-3.5" aria-hidden="true" />
                <span>
                  {isOpeningMeeting ? "Connecting..." : "Join Consultation"}
                </span>
              </Button>
            ) : null}

            {directionsUrl ? (
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="size-3.5" aria-hidden="true" />
                  <span>Directions</span>
                </a>
              </Button>
            ) : null}

            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href={detailHref}>
                <span>View Details</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
