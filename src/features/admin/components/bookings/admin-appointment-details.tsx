"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CreditCard,
  Mail,
  ReceiptText,
  Stethoscope,
  UserRound,
  Video,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { VerificationBadge } from "@/components/doctors/verification-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { useAdminAppointmentDetails } from "@/features/admin/hooks/use-admin-appointments";
import { PaymentStatusBadge } from "@/features/payments/components/payment-status-badge";
import { formatCurrency, formatDate, formatTime, getInitials } from "@/utils/format";

export interface AdminAppointmentDetailsViewProps {
  appointmentId: string;
}

export function AdminAppointmentDetailsView({
  appointmentId,
}: AdminAppointmentDetailsViewProps) {
  const detailsQuery = useAdminAppointmentDetails(appointmentId);
  const appointment = detailsQuery.appointment;

  if (detailsQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (detailsQuery.isError || !appointment) {
    return (
      <DashboardError
        title="Appointment record unavailable"
        message={
          detailsQuery.error?.message ||
          "The requested appointment record could not be found."
        }
        onRetry={() => void detailsQuery.refetch()}
        homeHref={ADMIN_ROUTES.BOOKINGS}
        homeLabel="Back to All Appointments"
      />
    );
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={`Appointment ${appointment.bookingReference}`}
        description="Administrative appointment verification, scheduling timeline, and billing summary."
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={appointment.appointmentStatus} />
            <PaymentStatusBadge
              paymentStatus={appointment.paymentStatus}
              showGateway={false}
            />
            {appointment.isDemoPreview ? (
              <Badge
                variant="outline"
                className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>
        }
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href={ADMIN_ROUTES.BOOKINGS}>
              <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
              Back to All Appointments
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Section 01 — Appointment Information */}
          <section
            aria-labelledby="apt-info-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
          >
            <h2
              id="apt-info-heading"
              className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"
            >
              <CalendarClock className="size-4 text-primary" aria-hidden="true" />
              <span>Appointment Information</span>
            </h2>

            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Appointment ID
                </dt>
                <dd className="font-mono text-xs text-foreground">
                  {appointment.id}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Booking Reference
                </dt>
                <dd className="font-mono font-semibold text-primary">
                  {appointment.bookingReference}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Booking Created
                </dt>
                <dd className="font-medium text-foreground">
                  {formatDate(appointment.createdAt)} ·{" "}
                  {formatTime(appointment.createdAt)}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Scheduled Consultation (BST)
                </dt>
                <dd className="font-medium text-foreground">
                  {formatDate(appointment.startAt)} ·{" "}
                  {formatTime(appointment.startAt)} –{" "}
                  {formatTime(appointment.endAt)}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Consultation Type
                </dt>
                <dd className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  {appointment.consultationMode === "Online" ? (
                    <Video className="size-4 text-primary" aria-hidden="true" />
                  ) : (
                    <Building2
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                  {appointment.consultationMode}
                </dd>
              </div>
              {appointment.consultationProgress ? (
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Consultation Progress
                  </dt>
                  <dd>
                    <StatusBadge status={appointment.consultationProgress} />
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>

          {/* Section 02 & 03 — Patient & Doctor Summary */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section
              aria-labelledby="apt-patient-heading"
              className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
            >
              <h2
                id="apt-patient-heading"
                className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"
              >
                <UserRound className="size-4 text-primary" aria-hidden="true" />
                <span>Patient Information</span>
              </h2>
              <div className="mt-4 flex items-center gap-3">
                <Avatar className="size-11 border border-border">
                  {appointment.patient.profileImage ? (
                    <AvatarImage
                      src={appointment.patient.profileImage}
                      alt={appointment.patient.name}
                    />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(appointment.patient.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">
                    {appointment.patient.name}
                  </p>
                  {appointment.patient.email ? (
                    <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <Mail className="size-3" aria-hidden="true" />
                      {appointment.patient.email}
                    </p>
                  ) : null}
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    ID: {appointment.patient.id}
                  </p>
                </div>
              </div>
              <p className="mt-4 rounded-lg border border-dashed border-border bg-muted/20 px-3 py-2 text-[11px] text-muted-foreground">
                Clinical privacy protection: symptoms, consultation notes, and
                prescriptions remain hidden from administrative views.
              </p>
            </section>

            <section
              aria-labelledby="apt-doctor-heading"
              className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
            >
              <h2
                id="apt-doctor-heading"
                className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"
              >
                <Stethoscope
                  className="size-4 text-primary"
                  aria-hidden="true"
                />
                <span>Specialist Information</span>
              </h2>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">
                    {appointment.doctor.name}
                  </p>
                  <VerificationBadge
                    isVerified={Boolean(appointment.doctor.isVerified)}
                    variant="inline"
                  />
                </div>
                {appointment.doctor.professionalTitle ? (
                  <p className="text-xs text-muted-foreground">
                    {appointment.doctor.professionalTitle}
                  </p>
                ) : null}
                <p className="text-xs text-foreground">
                  Department: {appointment.department.name}
                </p>
                {appointment.doctor.registrationNumber ? (
                  <p className="font-mono text-xs text-muted-foreground">
                    Reg #{appointment.doctor.registrationNumber}
                  </p>
                ) : null}
                {appointment.doctor.clinicName ? (
                  <p className="text-xs text-muted-foreground">
                    Clinic: {appointment.doctor.clinicName}
                  </p>
                ) : null}

                <div className="pt-2">
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={ROUTE_HELPERS.adminDoctorDetails(
                        appointment.doctor.id
                      )}
                    >
                      Inspect Doctor Profile
                    </Link>
                  </Button>
                </div>
              </div>
            </section>
          </div>

          {/* Section 05 — Booking Timeline */}
          <section
            aria-labelledby="apt-timeline-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
          >
            <h2
              id="apt-timeline-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Booking Timeline
            </h2>

            {appointment.timeline.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                No timeline events recorded for this appointment yet.
              </p>
            ) : (
              <ol className="mt-4 space-y-3 border-l-2 border-primary/25 pl-4">
                {appointment.timeline.map((event, idx) => (
                  <li key={`${event.type}-${idx}`} className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">
                      {event.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(event.timestamp)} ·{" "}
                      {formatTime(event.timestamp)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Section 04 — Financial Summary */}
        <aside>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:sticky lg:top-24">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
              <CreditCard className="size-4 text-primary" aria-hidden="true" />
              <span>Financial Summary</span>
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Consultation Fee</dt>
                <dd className="font-medium tabular-nums">
                  {formatCurrency(appointment.fee, {
                    currency: appointment.currency,
                  })}
                </dd>
              </div>
              {typeof appointment.serviceFee === "number" ? (
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Platform Fee</dt>
                  <dd className="font-medium tabular-nums">
                    {formatCurrency(appointment.serviceFee, {
                      currency: appointment.currency,
                    })}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-border pt-3">
                <dt className="font-semibold text-foreground">Total Payable</dt>
                <dd className="font-heading text-base font-bold text-foreground tabular-nums">
                  {formatCurrency(
                    appointment.totalPayable ?? appointment.fee,
                    { currency: appointment.currency }
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Payment Status</dt>
                <dd>
                  <PaymentStatusBadge
                    paymentStatus={appointment.paymentStatus}
                    showGateway={false}
                  />
                </dd>
              </div>
              {appointment.transactionReference ? (
                <div className="space-y-1 border-t border-border/70 pt-3">
                  <dt className="text-xs text-muted-foreground">
                    Gateway Reference
                  </dt>
                  <dd className="font-mono text-xs font-semibold break-all text-foreground">
                    {appointment.transactionReference}
                  </dd>
                </div>
              ) : null}
              {appointment.paidAt ? (
                <div className="flex items-center justify-between text-xs">
                  <dt className="text-muted-foreground">Paid Date</dt>
                  <dd className="font-medium text-foreground">
                    {formatDate(appointment.paidAt)}
                  </dd>
                </div>
              ) : null}
            </dl>

            {appointment.transactionId ? (
              <div className="mt-5">
                <Button asChild className="w-full" variant="outline">
                  <Link
                    href={ROUTE_HELPERS.adminTransactionDetails(
                      appointment.transactionId
                    )}
                  >
                    <ReceiptText className="mr-1.5 size-4" aria-hidden="true" />
                    Inspect Related Transaction
                  </Link>
                </Button>
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
