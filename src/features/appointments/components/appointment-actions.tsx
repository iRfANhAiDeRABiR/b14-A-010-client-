"use client";

import Link from "next/link";
import {
  CreditCard,
  Eye,
  FileText,
  MapPin,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
  Star,
  Video,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";
import { buildSafeDirectionsUrl } from "@/features/clinics/utils/clinic.utils";

export interface AppointmentActionsProps {
  appointment: AppointmentRecord;
  compact?: boolean;
  isJoining?: boolean;
  onJoinConsultation?: (appointmentId: string) => void;
  onRequestCancel?: (appointment: AppointmentRecord) => void;
  onRequestReview?: (appointment: AppointmentRecord) => void;
}

export function AppointmentActions({
  appointment,
  compact = false,
  isJoining = false,
  onJoinConsultation,
  onRequestCancel,
  onRequestReview,
}: AppointmentActionsProps) {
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

  const paymentStatusHref = appointment.paymentReference
    ? ROUTE_HELPERS.paymentResult("success", appointment.paymentReference)
    : detailHref;

  if (compact) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        {actions.canCompletePayment ? (
          <Button asChild size="sm" className="h-8 gap-1 px-2.5 text-xs">
            <Link href={ROUTE_HELPERS.checkoutAppointment(appointment.id)}>
              <CreditCard className="size-3.5" aria-hidden="true" />
              <span>Pay Now</span>
            </Link>
          </Button>
        ) : actions.canCheckPaymentStatus ? (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <Link href={paymentStatusHref}>
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span>Check Payment</span>
            </Link>
          </Button>
        ) : actions.canJoinConsultation && onJoinConsultation ? (
          <Button
            type="button"
            size="sm"
            disabled={isJoining}
            onClick={() => onJoinConsultation(appointment.id)}
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <Video className="size-3.5" aria-hidden="true" />
            <span>{isJoining ? "Joining..." : "Join"}</span>
          </Button>
        ) : actions.canViewPrescription ? (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <Link href={`${detailHref}#prescription`}>
              <FileText className="size-3.5" aria-hidden="true" />
              <span>Prescription</span>
            </Link>
          </Button>
        ) : (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <Link href={detailHref}>
              <Eye className="size-3.5" aria-hidden="true" />
              <span>Details</span>
            </Link>
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={`More actions for ${appointment.appointmentReference}`}
            >
              <MoreHorizontal className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <Link href={detailHref} className="flex items-center gap-2">
                <Eye className="size-4" aria-hidden="true" />
                <span>View Details</span>
              </Link>
            </DropdownMenuItem>

            {directionsUrl ? (
              <DropdownMenuItem asChild>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                >
                  <MapPin className="size-4" aria-hidden="true" />
                  <span>Clinic Directions</span>
                </a>
              </DropdownMenuItem>
            ) : null}

            {actions.canViewPrescription ? (
              <DropdownMenuItem asChild>
                <Link
                  href={`${detailHref}#prescription`}
                  className="flex items-center gap-2"
                >
                  <FileText className="size-4" aria-hidden="true" />
                  <span>View Prescription</span>
                </Link>
              </DropdownMenuItem>
            ) : null}

            {actions.canDownloadReceipt && appointment.paymentId ? (
              <DropdownMenuItem asChild>
                <Link
                  href={ROUTE_HELPERS.patientPaymentInvoice(
                    appointment.paymentId
                  )}
                  className="flex items-center gap-2"
                >
                  <CreditCard className="size-4" aria-hidden="true" />
                  <span>View Payment Invoice</span>
                </Link>
              </DropdownMenuItem>
            ) : null}

            {actions.canLeaveReview ? (
              onRequestReview ? (
                <DropdownMenuItem
                  onClick={() => onRequestReview(appointment)}
                  className="flex items-center gap-2"
                >
                  <Star className="size-4 text-warning" aria-hidden="true" />
                  <span>Leave Review</span>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem asChild>
                  <Link
                    href={`${detailHref}#review`}
                    className="flex items-center gap-2"
                  >
                    <Star className="size-4 text-warning" aria-hidden="true" />
                    <span>Leave Review</span>
                  </Link>
                </DropdownMenuItem>
              )
            ) : null}

            {actions.canBookAgain ? (
              <DropdownMenuItem asChild>
                <Link
                  href={ROUTE_HELPERS.bookDoctor(appointment.doctor.id)}
                  className="flex items-center gap-2"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  <span>Book Again</span>
                </Link>
              </DropdownMenuItem>
            ) : null}

            {actions.canCancel && onRequestCancel ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onRequestCancel(appointment)}
                  className="flex items-center gap-2"
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  <span>Cancel Appointment</span>
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {actions.canCompletePayment ? (
        <Button asChild size="sm" className="gap-1.5">
          <Link href={ROUTE_HELPERS.checkoutAppointment(appointment.id)}>
            <CreditCard className="size-3.5" aria-hidden="true" />
            <span>Complete Payment</span>
          </Link>
        </Button>
      ) : null}

      {actions.canCheckPaymentStatus ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={paymentStatusHref}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>Check Payment Status</span>
          </Link>
        </Button>
      ) : null}

      {actions.canJoinConsultation && onJoinConsultation ? (
        <Button
          type="button"
          size="sm"
          disabled={isJoining}
          onClick={() => onJoinConsultation(appointment.id)}
          className="gap-1.5"
        >
          <Video className="size-3.5" aria-hidden="true" />
          <span>{isJoining ? "Connecting..." : "Join Consultation"}</span>
        </Button>
      ) : null}

      {directionsUrl ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
            <MapPin className="size-3.5" aria-hidden="true" />
            <span>Directions</span>
          </a>
        </Button>
      ) : null}

      {actions.canViewPrescription ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={`${detailHref}#prescription`}>
            <FileText className="size-3.5" aria-hidden="true" />
            <span>Prescription</span>
          </Link>
        </Button>
      ) : null}

      {actions.canDownloadReceipt && appointment.paymentId ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={ROUTE_HELPERS.patientPaymentInvoice(appointment.paymentId)}>
            <CreditCard className="size-3.5" aria-hidden="true" />
            <span>View Invoice</span>
          </Link>
        </Button>
      ) : null}

      {actions.canLeaveReview ? (
        onRequestReview ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onRequestReview(appointment)}
            className="gap-1.5"
          >
            <Star className="size-3.5 text-warning" aria-hidden="true" />
            <span>Leave Review</span>
          </Button>
        ) : (
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={`${detailHref}#review`}>
              <Star className="size-3.5 text-warning" aria-hidden="true" />
              <span>Leave Review</span>
            </Link>
          </Button>
        )
      ) : null}

      {actions.canBookAgain ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={ROUTE_HELPERS.bookDoctor(appointment.doctor.id)}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Book Again</span>
          </Link>
        </Button>
      ) : null}

      {actions.canCancel && onRequestCancel ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onRequestCancel(appointment)}
          className="gap-1.5 text-destructive hover:bg-destructive-subtle/40 hover:text-destructive"
        >
          <XCircle className="size-3.5" aria-hidden="true" />
          <span>Cancel</span>
        </Button>
      ) : null}

      <Button asChild size="sm" variant="ghost" className="gap-1.5">
        <Link href={detailHref}>
          <Eye className="size-3.5" aria-hidden="true" />
          <span>View Details</span>
        </Link>
      </Button>
    </div>
  );
}
