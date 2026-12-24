"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CreditCard,
  Hospital,
  Video,
  XCircle,
} from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardEmptyState } from "@/components/dashboard/shared/dashboard-shared";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";
import {
  formatDhakaShortDate,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";

export interface UpcomingAppointmentsProps {
  appointments: AppointmentRecord[];
  onJoinConsultation?: (appointmentId: string) => void;
  joiningAppointmentId?: string | null;
  onRequestCancel?: (appointment: AppointmentRecord) => void;
}

export function UpcomingAppointments({
  appointments,
  onJoinConsultation,
  joiningAppointmentId,
  onRequestCancel,
}: UpcomingAppointmentsProps) {
  return (
    <DashboardSection
      title="Upcoming & Active Reservations"
      description="Confirmed consultations and pending bookings awaiting completion."
      action={
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={`${PATIENT_ROUTES.APPOINTMENTS}?group=upcoming`}>
            <span>View All</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      {appointments.length === 0 ? (
        <DashboardEmptyState
          icon={CalendarClock}
          title="No active appointments"
          description="When you book or hold a consultation slot, it appears here with quick payment and check-in controls."
          action={
            <Button asChild size="sm">
              <Link href={PUBLIC_ROUTES.DOCTORS}>Find a Specialist</Link>
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {appointments.slice(0, 4).map((item) => {
            const slotDate = getSlotDateInDhaka(item.startAt);
            const actions = getAppointmentActions(item);
            const isJoining = joiningAppointmentId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={ROUTE_HELPERS.patientAppointmentDetails(item.id)}
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {item.doctor.name}
                    </Link>
                    <StatusBadge status={item.appointmentStatus} />
                    <StatusBadge status={item.paymentStatus} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {item.doctor.departmentName ? (
                      <span>{item.doctor.departmentName}</span>
                    ) : null}
                    {slotDate ? (
                      <span>{formatDhakaShortDate(slotDate)}</span>
                    ) : null}
                    <span>
                      {formatSlotTimeRange({
                        startAt: item.startAt,
                        endAt: item.endAt,
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {item.consultationMode === "Online" ? (
                        <Video className="size-3 text-primary" aria-hidden="true" />
                      ) : (
                        <Hospital className="size-3 text-primary" aria-hidden="true" />
                      )}
                      {item.consultationMode}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {actions.canCompletePayment ? (
                    <Button asChild size="sm" className="h-8 gap-1.5 px-3 text-xs">
                      <Link href={ROUTE_HELPERS.checkoutAppointment(item.id)}>
                        <CreditCard className="size-3.5" aria-hidden="true" />
                        <span>Pay Now</span>
                      </Link>
                    </Button>
                  ) : null}

                  {actions.canJoinConsultation && onJoinConsultation ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isJoining}
                      onClick={() => onJoinConsultation(item.id)}
                      className="h-8 gap-1.5 px-3 text-xs"
                    >
                      <Video className="size-3.5" aria-hidden="true" />
                      <span>{isJoining ? "Joining..." : "Join"}</span>
                    </Button>
                  ) : null}

                  {actions.canCancel && onRequestCancel ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onRequestCancel(item)}
                      className="h-8 gap-1.5 px-3 text-xs text-destructive hover:bg-destructive-subtle/40 hover:text-destructive"
                    >
                      <XCircle className="size-3.5" aria-hidden="true" />
                      <span>Cancel</span>
                    </Button>
                  ) : null}

                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="h-8 px-2.5 text-xs"
                  >
                    <Link href={ROUTE_HELPERS.patientAppointmentDetails(item.id)}>
                      Details
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardSection>
  );
}
