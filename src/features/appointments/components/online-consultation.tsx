"use client";

import { ExternalLink, Loader2, ShieldCheck, Video } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppointmentMeeting } from "@/features/appointments/hooks/use-appointment-meeting";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { getAppointmentActions } from "@/features/appointments/utils/appointment-actions.utils";

export interface OnlineConsultationProps {
  appointment: AppointmentRecord;
}

export function OnlineConsultation({ appointment }: OnlineConsultationProps) {
  const { mutate: openMeeting, isPending } = useAppointmentMeeting();
  const actions = getAppointmentActions(appointment);

  const isInProgress = appointment.consultationProgress === "In-Progress";
  const isCompleted = appointment.appointmentStatus === "Completed";
  const isCancelled = appointment.appointmentStatus === "Cancelled";
  const isPendingPayment = appointment.appointmentStatus === "Pending";

  return (
    <DashboardSection
      title="Online Consultation Room"
      description="Verified video consultation access opens when your appointment is confirmed and active."
    >
      <div className="flex flex-col gap-4 rounded-2xl border border-primary/25 bg-accent/35 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Video className="size-4 text-primary" aria-hidden="true" />
              <span>Telehealth Video Session</span>
            </span>

            {isInProgress ? (
              <Badge className="bg-success text-success-foreground">
                Live Session Active
              </Badge>
            ) : actions.canJoinConsultation ? (
              <Badge variant="outline" className="border-primary/30 text-primary">
                Ready to Join
              </Badge>
            ) : null}
          </div>

          <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
            {isCancelled
              ? "This online reservation was cancelled."
              : isCompleted
                ? "This video consultation has finished. Check your prescription and clinical notes below."
                : isPendingPayment
                  ? "Complete your payment first so your CareSync consultation link can be issued."
                  : actions.canJoinConsultation
                    ? "Click Join Consultation to retrieve your verified secure room link and open the video session in a new tab."
                    : "Your video consultation room link unlocks closer to the scheduled start time once your specialist opens check-in."}
          </p>

          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
            <span>
              CareSync verifies HTTPS meeting links directly from your booking
              record before opening.
            </span>
          </p>
        </div>

        {actions.canJoinConsultation ? (
          <Button
            type="button"
            disabled={isPending}
            onClick={() => openMeeting(appointment.id)}
            className="shrink-0 gap-1.5"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ExternalLink className="size-4" aria-hidden="true" />
            )}
            <span>
              {isPending ? "Verifying Link..." : "Join Online Consultation"}
            </span>
          </Button>
        ) : null}
      </div>
    </DashboardSection>
  );
}
