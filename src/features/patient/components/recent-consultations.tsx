"use client";

import Link from "next/link";
import {
  ArrowRight,
  FileText,
  History,
  RotateCcw,
  Star,
} from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardEmptyState } from "@/components/dashboard/shared/dashboard-shared";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";
import {
  formatDhakaShortDate,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";

export interface RecentConsultationsProps {
  appointments: AppointmentRecord[];
  onRequestReview?: (appointment: AppointmentRecord) => void;
}

export function RecentConsultations({
  appointments,
  onRequestReview,
}: RecentConsultationsProps) {
  return (
    <DashboardSection
      title="Recent Consultations"
      description="Past consultations with digital prescriptions, clinical notes, and review options."
      action={
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={`${PATIENT_ROUTES.APPOINTMENTS}?group=completed`}>
            <span>Full History</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      {appointments.length === 0 ? (
        <DashboardEmptyState
          icon={History}
          title="No completed consultations yet"
          description="Completed or closed appointments and their digital prescriptions will appear here."
          action={
            <Button asChild size="sm">
              <Link href={PUBLIC_ROUTES.DOCTORS}>Explore Doctors</Link>
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {appointments.slice(0, 4).map((item) => {
            const slotDate = getSlotDateInDhaka(item.startAt);
            const actions = getAppointmentActions(item);
            const detailHref = ROUTE_HELPERS.patientAppointmentDetails(item.id);

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={detailHref}
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {item.doctor.name}
                    </Link>
                    <StatusBadge status={item.appointmentStatus} />
                    {item.hasPrescription ? (
                      <Badge
                        variant="outline"
                        className="border-primary/25 bg-accent/60 text-[11px] text-primary"
                      >
                        <FileText className="mr-1 size-3" aria-hidden="true" />
                        Prescription
                      </Badge>
                    ) : null}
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
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {actions.canLeaveReview && onRequestReview ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onRequestReview(item)}
                      className="h-8 gap-1.5 px-3 text-xs"
                    >
                      <Star className="size-3.5 text-warning" aria-hidden="true" />
                      <span>Rate Visit</span>
                    </Button>
                  ) : null}

                  {actions.canBookAgain ? (
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1.5 px-3 text-xs"
                    >
                      <Link href={ROUTE_HELPERS.bookDoctor(item.doctor.id)}>
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                        <span>Book Again</span>
                      </Link>
                    </Button>
                  ) : null}

                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="h-8 px-2.5 text-xs"
                  >
                    <Link href={detailHref}>View Record</Link>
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
