"use client";

import Link from "next/link";
import { Hospital, ShieldCheck, Video } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { ROUTE_HELPERS } from "@/constants/routes";
import { AppointmentActions } from "@/features/appointments/components/appointment-actions";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";
import {
  formatDhakaShortDate,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import { formatCurrency } from "@/utils";

export interface AppointmentTableProps {
  appointments: AppointmentRecord[];
  joiningAppointmentId?: string | null;
  onJoinConsultation?: (appointmentId: string) => void;
  onRequestCancel?: (appointment: AppointmentRecord) => void;
  onRequestReview?: (appointment: AppointmentRecord) => void;
}

export function AppointmentTable({
  appointments,
  joiningAppointmentId,
  onJoinConsultation,
  onRequestCancel,
  onRequestReview,
}: AppointmentTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs lg:block">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                Specialist & Reference
              </th>
              <th scope="col" className="px-4 py-3.5">
                Schedule (BST)
              </th>
              <th scope="col" className="px-4 py-3.5">
                Mode
              </th>
              <th scope="col" className="px-4 py-3.5">
                Fee & Payment
              </th>
              <th scope="col" className="px-4 py-3.5">
                Status
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {appointments.map((appointment) => {
              const slotDate = getSlotDateInDhaka(appointment.startAt);
              const actions = getAppointmentActions(appointment);
              const detailHref = ROUTE_HELPERS.patientAppointmentDetails(
                appointment.id
              );

              return (
                <tr
                  key={appointment.id}
                  className="transition-colors hover:bg-muted/20"
                >
                  <td className="px-4 py-4 align-top">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={detailHref}
                          className="font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {appointment.doctor.name}
                        </Link>
                        {appointment.doctor.isVerified ? (
                          <ShieldCheck
                            className="size-3.5 shrink-0 text-primary"
                            aria-label="Verified Specialist"
                          />
                        ) : null}
                      </div>

                      {appointment.doctor.departmentName ? (
                        <p className="text-xs text-muted-foreground">
                          {appointment.doctor.departmentName}
                        </p>
                      ) : null}

                      <p className="font-mono text-[11px] text-muted-foreground">
                        {appointment.appointmentReference}
                      </p>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top whitespace-nowrap">
                    <div className="space-y-1 text-xs">
                      <p className="font-medium text-foreground">
                        {slotDate ? formatDhakaShortDate(slotDate) : "Scheduled"}
                      </p>
                      <p className="text-muted-foreground">
                        {formatSlotTimeRange({
                          startAt: appointment.startAt,
                          endAt: appointment.endAt,
                        })}
                      </p>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="space-y-1 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                        {appointment.consultationMode === "Online" ? (
                          <Video className="size-3.5 text-primary" aria-hidden="true" />
                        ) : (
                          <Hospital
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                          />
                        )}
                        {appointment.consultationMode}
                      </span>
                      {(appointment.clinicName ??
                        appointment.doctor.clinicName) ? (
                        <p className="line-clamp-1 max-w-44 text-muted-foreground">
                          {appointment.clinicName ??
                            appointment.doctor.clinicName}
                        </p>
                      ) : null}
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-foreground">
                        {formatCurrency(appointment.consultationFee)}
                      </p>
                      <StatusBadge status={appointment.paymentStatus} />
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col items-start gap-1.5">
                      <StatusBadge status={appointment.appointmentStatus} />
                      {actions.isExpiredPending ? (
                        <Badge
                          variant="outline"
                          className="border-destructive-border bg-destructive-subtle/40 text-[11px] text-destructive"
                        >
                          Hold Expired
                        </Badge>
                      ) : appointment.consultationProgress !== "Pending" &&
                        appointment.appointmentStatus !== "Cancelled" ? (
                        <span className="text-[11px] font-medium text-muted-foreground">
                          Stage: {appointment.consultationProgress}
                        </span>
                      ) : null}
                    </div>
                  </td>

                  <td className="px-4 py-4 text-right align-top">
                    <AppointmentActions
                      appointment={appointment}
                      compact
                      isJoining={joiningAppointmentId === appointment.id}
                      onJoinConsultation={onJoinConsultation}
                      onRequestCancel={onRequestCancel}
                      onRequestReview={onRequestReview}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
