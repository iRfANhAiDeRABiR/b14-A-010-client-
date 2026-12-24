"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  FileSearch,
  Headphones,
  Hospital,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { DoctorImage } from "@/components/doctors/doctor-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { PATIENT_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { AppointmentActions } from "@/features/appointments/components/appointment-actions";
import { AppointmentTimeline } from "@/features/appointments/components/appointment-timeline";
import { CancelAppointmentDialog } from "@/features/appointments/components/cancel-appointment-dialog";
import { ClinicDirections } from "@/features/appointments/components/clinic-directions";
import { OnlineConsultation } from "@/features/appointments/components/online-consultation";
import { ReservationCountdown } from "@/features/appointments/components/reservation-countdown";
import { useAppointmentDetails } from "@/features/appointments/hooks/use-appointment-details";
import { useAppointmentMeeting } from "@/features/appointments/hooks/use-appointment-meeting";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import { TransactionReference } from "@/features/payments/components/transaction-reference";
import { ConsultationNotes } from "@/features/prescriptions/components/consultation-notes";
import { PrescriptionCard } from "@/features/prescriptions/components/prescription-card";
import {
  ReviewDialog,
  ReviewFormPanel,
} from "@/features/reviews/components/review-dialog";
import { SubmittedReview } from "@/features/reviews/components/submitted-review";
import { formatCurrency, formatDate } from "@/utils";

export interface AppointmentDetailsProps {
  appointmentId: string;
}

export function AppointmentDetails({ appointmentId }: AppointmentDetailsProps) {
  const {
    appointment,
    isPending,
    isFetching,
    isError,
    isNotFound,
    isForbidden,
    refetch,
  } = useAppointmentDetails(appointmentId, {
    enableLivePolling: true,
    notifyStatusChanges: true,
  });

  const { mutate: openMeeting, isPending: isOpeningMeeting } =
    useAppointmentMeeting();

  const [isCancelOpen, setIsCancelOpen] = React.useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = React.useState(false);

  if (isPending && !appointment) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading appointment details"
        className="space-y-6"
      >
        <Skeleton className="h-9 w-48 rounded-lg" />
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-52 rounded-2xl" />
      </div>
    );
  }

  if (isNotFound) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-border bg-card p-8 text-center shadow-xs">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
          <FileSearch className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Appointment Not Found
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t locate this consultation record. It may have been removed
          or the link may be incorrect.
        </p>
        <Button asChild size="sm">
          <Link href={PATIENT_ROUTES.APPOINTMENTS}>Back to My Appointments</Link>
        </Button>
      </div>
    );
  }

  if (isForbidden) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-destructive-border bg-card p-8 text-center shadow-xs">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-destructive-subtle text-destructive">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Access Restricted
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You can only view consultation details belonging to your own patient
          account.
        </p>
        <Button asChild size="sm" variant="outline">
          <Link href={PATIENT_ROUTES.APPOINTMENTS}>Return to My Appointments</Link>
        </Button>
      </div>
    );
  }

  if (isError || !appointment) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={PATIENT_ROUTES.APPOINTMENTS}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to My Appointments</span>
          </Link>
        </Button>
        <DashboardError
          title="Unable to load appointment details"
          message="We couldn't fetch this consultation record right now. Please retry."
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  const slotDate = getSlotDateInDhaka(appointment.startAt);
  const actions = getAppointmentActions(appointment);
  const isFinal =
    appointment.appointmentStatus === "Cancelled" ||
    (appointment.appointmentStatus === "Completed" &&
      Boolean(appointment.hasPrescription));

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb Navigation & Live Sync Status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={PATIENT_ROUTES.APPOINTMENTS}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to My Appointments</span>
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {appointment.isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-warning"
            >
              Development Preview
            </Badge>
          ) : null}

          {!isFinal ? (
            <Badge
              variant="outline"
              className="gap-1.5 border-primary/25 bg-accent/60 text-primary"
            >
              <Radio
                className={`size-3 ${isFetching ? "animate-pulse" : ""}`}
                aria-hidden="true"
              />
              <span>Live updates (8s polling)</span>
            </Badge>
          ) : null}
        </div>
      </div>

      {/* Main Header Summary Card */}
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                Consultation Details
              </h1>
              <StatusBadge status={appointment.appointmentStatus} />
              <StatusBadge status={appointment.paymentStatus} />
              {appointment.consultationProgress !== "Pending" &&
              appointment.appointmentStatus !== "Cancelled" ? (
                <Badge variant="secondary">
                  {appointment.consultationProgress}
                </Badge>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {slotDate ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                  <span>{formatDhakaDateHeading(slotDate)}</span>
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Clock className="size-4 text-primary" aria-hidden="true" />
                <span>
                  {formatSlotTimeRange({
                    startAt: appointment.startAt,
                    endAt: appointment.endAt,
                  })}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                {appointment.consultationMode === "Online" ? (
                  <Video className="size-4 text-primary" aria-hidden="true" />
                ) : (
                  <Hospital className="size-4 text-primary" aria-hidden="true" />
                )}
                <span>{appointment.consultationMode} Consultation</span>
              </span>
            </div>
          </div>

          <TransactionReference
            label="Appointment Reference"
            value={appointment.appointmentReference}
            copiedToastMessage="Appointment reference copied."
            className="sm:min-w-64"
          />
        </div>

        {/* Pending Payment Countdown Banner */}
        <ReservationCountdown
          reservationExpiresAt={appointment.reservationExpiresAt}
          serverTime={appointment.serverTime}
          active={
            appointment.appointmentStatus === "Pending" &&
            appointment.paymentStatus === "Unpaid" &&
            !appointment.paymentProcessing
          }
          onExpire={() => {
            void refetch();
          }}
        />

        <Separator />

        <AppointmentActions
          appointment={appointment}
          isJoining={isOpeningMeeting}
          onJoinConsultation={(id) => openMeeting(id)}
          onRequestCancel={() => setIsCancelOpen(true)}
          onRequestReview={() => setIsReviewDialogOpen(true)}
        />
      </div>

      {/* Mode-Specific Check-In / Venue Card */}
      {appointment.consultationMode === "Online" ? (
        <OnlineConsultation appointment={appointment} />
      ) : (
        <ClinicDirections appointment={appointment} />
      )}

      {/* Specialist & Clinical / Payment Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <DashboardSection title="Specialist & Clinical Notes">
            <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-2xs">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="w-20 shrink-0 overflow-hidden rounded-xl border border-border">
                  <DoctorImage
                    src={appointment.doctor.profileImage}
                    alt={appointment.doctor.name}
                    name={appointment.doctor.name}
                    className="aspect-square"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={ROUTE_HELPERS.doctorDetails(appointment.doctor.id)}
                      className="font-heading text-lg font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {appointment.doctor.name}
                    </Link>
                    {appointment.doctor.isVerified ? (
                      <ShieldCheck
                        className="size-4 text-primary"
                        aria-label="Verified Specialist"
                      />
                    ) : null}
                  </div>

                  {appointment.doctor.departmentName ? (
                    <p className="text-sm font-medium text-primary">
                      {appointment.doctor.departmentName}
                    </p>
                  ) : null}

                  {appointment.doctor.qualifications?.length ? (
                    <p className="text-xs text-muted-foreground">
                      {appointment.doctor.qualifications.join(", ")}
                    </p>
                  ) : null}

                  {appointment.doctor.registrationNumber ? (
                    <p className="font-mono text-[11px] text-muted-foreground">
                      BMDC Reg: {appointment.doctor.registrationNumber}
                    </p>
                  ) : null}
                </div>

                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="shrink-0 gap-1.5"
                >
                  <Link href={ROUTE_HELPERS.doctorDetails(appointment.doctor.id)}>
                    <Stethoscope className="size-4" aria-hidden="true" />
                    <span>View Doctor</span>
                  </Link>
                </Button>
              </div>

              <Separator />

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Reported Symptoms
                  </p>
                  <p className="mt-1 leading-relaxed text-foreground">
                    {appointment.symptoms?.trim() || "No symptom details recorded."}
                  </p>
                </div>

                {appointment.medicalHistory?.trim() ? (
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Relevant Medical History
                    </p>
                    <p className="mt-1 leading-relaxed text-foreground">
                      {appointment.medicalHistory}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </DashboardSection>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <DashboardSection title="Payment Summary">
            <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Consultation Fee</dt>
                  <dd className="font-semibold text-foreground">
                    {formatCurrency(appointment.consultationFee)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Payment Status</dt>
                  <dd>
                    <StatusBadge status={appointment.paymentStatus} />
                  </dd>
                </div>
                {appointment.paidAt ? (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Verified Paid At</dt>
                    <dd className="font-medium text-foreground">
                      {formatDate(appointment.paidAt)}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {appointment.transactionId ? (
                <TransactionReference
                  label="Transaction ID"
                  value={appointment.transactionId}
                  copiedToastMessage="Transaction ID copied."
                />
              ) : null}

              {appointment.paymentReference ? (
                <TransactionReference
                  label="Payment Reference"
                  value={appointment.paymentReference}
                  copiedToastMessage="Payment reference copied."
                />
              ) : null}

              <Separator />

              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Need assistance with this consultation?</span>
                <Button
                  asChild
                  size="sm"
                  variant="ghost"
                  className="h-8 gap-1.5 px-2.5 text-primary"
                >
                  <Link href={ROUTE_HELPERS.contactWithSubject("appointment-help")}>
                    <Headphones className="size-3.5" aria-hidden="true" />
                    <span>Support</span>
                  </Link>
                </Button>
              </div>
            </div>
          </DashboardSection>
        </div>
      </div>

      {/* Authoritative Lifecycle Timeline */}
      <AppointmentTimeline appointment={appointment} />

      {/* Digital Prescription */}
      <div id="prescription">
        <PrescriptionCard appointment={appointment} />
      </div>

      {/* Consultation Notes & Summaries */}
      <div id="notes">
        <ConsultationNotes appointment={appointment} />
      </div>

      {/* Patient Review & Feedback Section */}
      <div id="review">
        <DashboardSection
          title="Consultation Feedback & Rating"
          description="Share a verified patient review once your appointment has been completed."
        >
          {appointment.review ? (
            <SubmittedReview
              review={appointment.review}
              doctorName={appointment.doctor.name}
            />
          ) : actions.canLeaveReview ? (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs sm:p-6">
              <ReviewFormPanel appointment={appointment} />
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
              Patient reviews unlock after your consultation is marked as{" "}
              <span className="font-medium text-foreground">Completed</span>.
            </div>
          )}
        </DashboardSection>
      </div>

      <CancelAppointmentDialog
        appointment={appointment}
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
      />

      <ReviewDialog
        appointment={appointment}
        open={isReviewDialogOpen}
        onOpenChange={setIsReviewDialogOpen}
      />
    </div>
  );
}
