"use client";

import * as React from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Hospital,
  MapPin,
  RefreshCw,
  Video,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { PaymentPreparationAction } from "@/features/appointments/components/payment-preparation-action";
import { ReservationCountdown } from "@/features/appointments/components/reservation-countdown";
import { ReservationExpired } from "@/features/appointments/components/reservation-expired";
import { useCancelAppointment } from "@/features/appointments/hooks/use-cancel-appointment";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import {
  canCancelPendingReservation,
  getAppointmentOutcomeHeading,
  isCancelledAppointment,
  isConfirmedPaidAppointment,
  isPendingUnpaidReservation,
  isReservationTimestampExpired,
} from "@/features/appointments/utils/appointment-status.utils";
import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
  getSlotDurationMinutes,
} from "@/features/appointments/utils/availability.utils";
import {
  computeServerClockOffsetMs,
  getSlotDateInDhaka,
} from "@/features/appointments/utils/booking.utils";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils";

export interface ReservationStatusStepProps {
  appointment: AppointmentRecord;
  onReconcileStatus?: () => Promise<unknown> | void;
  isReconciling?: boolean;
}

export function ReservationStatusStep({
  appointment,
  onReconcileStatus,
  isReconciling = false,
}: ReservationStatusStepProps) {
  const [copiedRef, setCopiedRef] = React.useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const [timerExpired, setTimerExpired] = React.useState<boolean>(() =>
    isPendingUnpaidReservation(appointment)
      ? isReservationTimestampExpired(
          appointment.reservationExpiresAt,
          computeServerClockOffsetMs(appointment.serverTime)
        )
      : false
  );
  const copyTimerRef = React.useRef<number | null>(null);

  const { mutateAsync: cancelReservation, isPending: isCancelling } =
    useCancelAppointment();

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isConfirmedPaid = isConfirmedPaidAppointment(appointment);
  const isCancelled = isCancelledAppointment(appointment);
  const isPendingUnpaid = isPendingUnpaidReservation(appointment);

  // If the server reconciled the appointment as Confirmed/Paid, it is NEVER expired!
  const effectiveExpired = isPendingUnpaid && timerExpired;
  const countdownActive = isPendingUnpaid && !effectiveExpired;
  const allowCancel = canCancelPendingReservation(appointment, effectiveExpired);

  const heading = getAppointmentOutcomeHeading(appointment, effectiveExpired);
  const slotDateStr = getSlotDateInDhaka(appointment.startAt);
  const durationMinutes = getSlotDurationMinutes(appointment);

  const handleTimerExpire = React.useCallback(() => {
    setTimerExpired(true);
    // Reconcile latest backend truth immediately (handles delayed payment confirmation!)
    void onReconcileStatus?.();
  }, [onReconcileStatus]);

  const handleCopyReference = async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      toast.info(
        "Clipboard unavailable. Select and copy the booking reference manually.",
        { id: "booking-ref-copy-fallback" }
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(appointment.appointmentReference);
      setCopiedRef(true);
      toast.success("Booking reference copied.", {
        id: "booking-ref-copy-success",
      });

      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedRef(false);
        copyTimerRef.current = null;
      }, 2200);
    } catch {
      toast.error("Unable to copy automatically. Copy the reference manually.", {
        id: "booking-ref-copy-error",
      });
    }
  };

  const handleConfirmCancel = async () => {
    try {
      await cancelReservation({
        appointmentId: appointment.id,
        doctorId: appointment.doctor.id,
      });
      setCancelDialogOpen(false);
    } catch {
      // Error surfaced via toast + cache reconciliation in useCancelAppointment
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Banner Header */}
      <div
        className={cn(
          "flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6",
          isConfirmedPaid
            ? "border-success-border bg-success-subtle/40"
            : isCancelled || effectiveExpired
              ? "border-destructive-border bg-destructive-subtle/35"
              : "border-primary/30 bg-accent/45"
        )}
      >
        <div className="flex items-start gap-3.5">
          <span
            className={cn(
              "inline-flex size-11 shrink-0 items-center justify-center rounded-xl shadow-2xs",
              isConfirmedPaid
                ? "bg-card text-success"
                : isCancelled || effectiveExpired
                  ? "bg-card text-destructive"
                  : "bg-card text-primary"
            )}
          >
            {isConfirmedPaid ? (
              <CheckCircle2 className="size-6" aria-hidden="true" />
            ) : isCancelled ? (
              <XCircle className="size-6" aria-hidden="true" />
            ) : effectiveExpired ? (
              <CalendarClock className="size-6" aria-hidden="true" />
            ) : (
              <CalendarCheck2 className="size-6" aria-hidden="true" />
            )}
          </span>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl">
                {heading.title}
              </h2>
              {appointment.isDemoPreview ? (
                <Badge
                  variant="outline"
                  className="border-warning-border bg-warning-subtle text-warning"
                >
                  Development Preview Reservation
                </Badge>
              ) : null}
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {heading.subtitle}
            </p>
          </div>
        </div>

        {onReconcileStatus ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isReconciling}
            onClick={() => {
              void onReconcileStatus();
            }}
            className="shrink-0 gap-1.5 bg-card"
          >
            <RefreshCw
              className={`size-3.5 ${isReconciling ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh Status</span>
          </Button>
        ) : null}
      </div>

      {/* Booking Reference + Copy */}
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Booking Reference
        </p>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
          <code className="font-mono text-base font-bold tracking-wide text-foreground select-all sm:text-lg">
            {appointment.appointmentReference}
          </code>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void handleCopyReference();
            }}
            aria-label={
              copiedRef
                ? `Booking reference ${appointment.appointmentReference} copied`
                : `Copy booking reference ${appointment.appointmentReference}`
            }
            className="h-8 shrink-0 gap-1.5"
          >
            {copiedRef ? (
              <>
                <Check className="size-3.5 text-success" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Authoritative Server-Timestamp Countdown OR Expired State */}
      {effectiveExpired ? (
        <ReservationExpired
          doctorId={appointment.doctor.id}
          doctorName={appointment.doctor.name}
          onRefreshStatus={
            onReconcileStatus
              ? () => {
                  void onReconcileStatus();
                }
              : undefined
          }
          isRefreshing={isReconciling}
        />
      ) : (
        <ReservationCountdown
          reservationExpiresAt={appointment.reservationExpiresAt}
          serverTime={appointment.serverTime}
          active={countdownActive}
          onExpire={handleTimerExpire}
        />
      )}

      {/* Independent Statuses + Authoritative Details */}
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1 rounded-xl border border-border/80 bg-muted/25 p-3">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Appointment Status
            </p>
            <StatusBadge status={appointment.appointmentStatus} />
          </div>

          <div className="space-y-1 rounded-xl border border-border/80 bg-muted/25 p-3">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Payment Status
            </p>
            <StatusBadge status={appointment.paymentStatus} />
          </div>

          <div className="space-y-1 rounded-xl border border-border/80 bg-muted/25 p-3">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Consultation Progress
            </p>
            <StatusBadge status={appointment.consultationProgress} />
          </div>
        </div>

        <Separator />

        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Doctor</dt>
            <dd className="text-right font-semibold text-foreground">
              {appointment.doctor.name}
            </dd>
          </div>

          {appointment.doctor.departmentName ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Department</dt>
              <dd className="text-right font-medium text-foreground">
                {appointment.doctor.departmentName}
              </dd>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              {appointment.consultationMode === "Online" ? (
                <Video className="size-4 text-primary" aria-hidden="true" />
              ) : (
                <Hospital className="size-4 text-primary" aria-hidden="true" />
              )}
              <span>Consultation Type</span>
            </dt>
            <dd className="font-semibold text-foreground">
              {appointment.consultationMode}
            </dd>
          </div>

          {slotDateStr ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                <span>Date</span>
              </dt>
              <dd className="text-right font-semibold text-foreground">
                {formatDhakaDateHeading(slotDateStr)}
              </dd>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-4 text-primary" aria-hidden="true" />
              <span>Time (Asia/Dhaka)</span>
            </dt>
            <dd className="text-right font-semibold text-foreground">
              {formatSlotTimeRange(appointment)}
              {durationMinutes > 0 ? ` (${durationMinutes} min)` : ""}
            </dd>
          </div>

          {appointment.consultationMode === "In-Person" &&
          (appointment.clinicName || appointment.clinicAddress) ? (
            <div className="flex items-start justify-between gap-3">
              <dt className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                <span>Location</span>
              </dt>
              <dd className="text-right font-medium text-foreground">
                {appointment.clinicName}
                {appointment.clinicAddress &&
                appointment.clinicAddress !== appointment.clinicName
                  ? ` — ${appointment.clinicAddress}`
                  : ""}
              </dd>
            </div>
          ) : null}

          <div className="flex items-baseline justify-between gap-3 border-t border-border/80 pt-3">
            <dt className="font-heading text-sm font-semibold text-foreground">
              Total Amount ({appointment.currency || "BDT"})
            </dt>
            <dd className="font-heading text-xl font-bold tracking-tight text-foreground">
              {formatCurrency(appointment.consultationFee)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Payment Preparation Boundary (only for active pending unpaid reservations) */}
      {isPendingUnpaid && !effectiveExpired ? (
        <PaymentPreparationAction
          disabled={isCancelling}
          payment={{
            appointmentId: appointment.id,
            appointmentReference: appointment.appointmentReference,
            appointmentStatus: appointment.appointmentStatus,
            paymentStatus: appointment.paymentStatus,
            consultationFee: appointment.consultationFee,
            currency: appointment.currency || "BDT",
            reservationExpiresAt: appointment.reservationExpiresAt ?? null,
            isExpired: effectiveExpired,
          }}
        />
      ) : null}

      {/* Actions Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {allowCancel ? (
            <Button
              type="button"
              variant="outline"
              disabled={isCancelling}
              onClick={() => setCancelDialogOpen(true)}
              className="border-destructive-border text-destructive hover:bg-destructive-subtle hover:text-destructive"
            >
              Cancel Reservation
            </Button>
          ) : null}

          {isCancelled ? (
            <Button asChild>
              <Link href={ROUTE_HELPERS.bookDoctor(appointment.doctor.id)}>
                Book Another Time
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline">
            <Link href={PATIENT_ROUTES.ROOT}>Go to Patient Dashboard</Link>
          </Button>

          <Button asChild variant="ghost" className="text-primary">
            <Link href={PUBLIC_ROUTES.DOCTORS}>Find Specialists</Link>
          </Button>
        </div>
      </div>

      {/* Accessible Cancellation Confirmation Dialog */}
      <ConfirmDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        title="Cancel this reservation?"
        description="Your reserved appointment time will be released. You can choose another available time later."
        confirmLabel="Cancel Reservation"
        cancelLabel="Keep Reservation"
        variant="destructive"
        pending={isCancelling}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
