import {
  BadgeCheck,
  CalendarDays,
  Clock,
  Hospital,
  MapPin,
  Video,
} from "lucide-react";

import { DoctorImage } from "@/components/doctors/doctor-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { Separator } from "@/components/ui/separator";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
  getSlotDurationMinutes,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";

export interface CheckoutDoctorCardProps {
  appointment: AppointmentRecord;
}

/**
 * Displays verified specialist and schedule metadata for payment review.
 * Intentionally omits private patient symptoms and medical history from the checkout screen.
 */
export function CheckoutDoctorCard({ appointment }: CheckoutDoctorCardProps) {
  const slotDate = getSlotDateInDhaka(appointment.startAt);
  const durationMinutes = getSlotDurationMinutes(appointment);
  const clinicName =
    appointment.clinicName ?? appointment.doctor.clinicName ?? null;
  const clinicAddress =
    appointment.clinicAddress ?? appointment.doctor.clinicAddress ?? null;
  const clinicCity =
    appointment.clinicCity ?? appointment.doctor.clinicCity ?? null;

  return (
    <section
      aria-label="Appointment details"
      className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
          Appointment Details
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={appointment.appointmentStatus} />
          <StatusBadge status={appointment.paymentStatus} />
        </div>
      </div>

      {/* Doctor Identity */}
      <div className="flex items-start gap-4">
        <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-muted">
          <DoctorImage
            src={appointment.doctor.profileImage ?? null}
            alt={`Portrait of ${appointment.doctor.name}`}
            name={appointment.doctor.name}
            className="aspect-square"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
              {appointment.doctor.name}
            </h3>
            {appointment.doctor.isVerified ? (
              <BadgeCheck
                aria-label="Verified specialist"
                className="size-4 shrink-0 text-primary"
              />
            ) : null}
          </div>

          {appointment.doctor.departmentName ? (
            <p className="text-xs font-semibold text-primary sm:text-sm">
              {appointment.doctor.departmentName}
            </p>
          ) : null}

          {appointment.doctor.qualifications &&
          appointment.doctor.qualifications.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              {appointment.doctor.qualifications.join(", ")}
            </p>
          ) : null}

          <p className="text-xs text-muted-foreground">
            Booking Reference:{" "}
            <code className="font-mono font-semibold text-foreground">
              {appointment.appointmentReference}
            </code>
          </p>
        </div>
      </div>

      <Separator />

      {/* Schedule & Location */}
      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div className="space-y-0.5 rounded-xl border border-border/75 bg-muted/20 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {appointment.consultationMode === "Online" ? (
              <Video className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Hospital className="size-3.5 text-primary" aria-hidden="true" />
            )}
            <span>Consultation Mode</span>
          </dt>
          <dd className="font-semibold text-foreground">
            {appointment.consultationMode} Consultation
          </dd>
        </div>

        <div className="space-y-0.5 rounded-xl border border-border/75 bg-muted/20 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
            <span>Date (Asia/Dhaka)</span>
          </dt>
          <dd className="font-semibold text-foreground">
            {slotDate ? formatDhakaDateHeading(slotDate) : "Scheduled Date"}
          </dd>
        </div>

        <div className="space-y-0.5 rounded-xl border border-border/75 bg-muted/20 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5 text-primary" aria-hidden="true" />
            <span>Time</span>
          </dt>
          <dd className="font-semibold text-foreground">
            {formatSlotTimeRange(appointment)}
            {durationMinutes > 0 ? ` (${durationMinutes} min)` : ""}
          </dd>
        </div>

        <div className="space-y-0.5 rounded-xl border border-border/75 bg-muted/20 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {appointment.consultationMode === "Online" ? (
              <Video className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
            )}
            <span>
              {appointment.consultationMode === "Online"
                ? "Consultation Access"
                : "Clinic Location"}
            </span>
          </dt>
          <dd className="text-xs leading-relaxed font-medium text-foreground">
            {appointment.consultationMode === "Online"
              ? "Available in your confirmed appointment after payment verification."
              : [clinicName, clinicAddress, clinicCity]
                  .filter(Boolean)
                  .join(", ") || "In-Person Medical Center"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
