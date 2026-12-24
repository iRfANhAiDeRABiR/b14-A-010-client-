import { CheckCircle2, Circle, Clock, XCircle } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils";

interface TimelineStepItem {
  id: string;
  label: string;
  description: string;
  state: "completed" | "current" | "cancelled" | "upcoming";
  timestamp?: string | null;
}

export interface AppointmentTimelineProps {
  appointment: AppointmentRecord;
}

export function AppointmentTimeline({ appointment }: AppointmentTimelineProps) {
  const isCancelled = appointment.appointmentStatus === "Cancelled";
  const isPaid = appointment.paymentStatus === "Paid";
  const isConfirmed =
    appointment.appointmentStatus === "Confirmed" ||
    appointment.appointmentStatus === "Completed";
  const isInProgress = appointment.consultationProgress === "In-Progress";
  const isCompleted =
    appointment.appointmentStatus === "Completed" ||
    appointment.consultationProgress === "Completed";
  const hasPrescription = Boolean(appointment.hasPrescription);

  const steps: TimelineStepItem[] = [
    {
      id: "reserved",
      label: "Appointment Reserved",
      description: `Slot requested for ${appointment.consultationMode} consultation.`,
      state: "completed",
      timestamp: appointment.createdAt,
    },
    ...(isCancelled
      ? [
          {
            id: "cancelled",
            label: "Reservation Cancelled",
            description:
              "Appointment was cancelled and consultation slot released.",
            state: "cancelled" as const,
            timestamp: appointment.cancelledAt ?? appointment.updatedAt,
          },
        ]
      : [
          {
            id: "payment",
            label: "Payment Verification",
            description: isPaid
              ? "Consultation fee verified and confirmed."
              : "Awaiting verified SSLCommerz payment completion.",
            state: (isPaid ? "completed" : "current") as TimelineStepItem["state"],
            timestamp: appointment.paidAt,
          },
          {
            id: "confirmed",
            label: "Specialist Confirmation",
            description: isConfirmed
              ? "Booking confirmed on doctor schedule."
              : "Confirmation follows verified payment.",
            state: (isConfirmed
              ? "completed"
              : isPaid
                ? "current"
                : "upcoming") as TimelineStepItem["state"],
            timestamp: appointment.confirmedAt,
          },
          {
            id: "consultation",
            label:
              appointment.consultationMode === "Online"
                ? "Online Consultation"
                : "In-Person Visit",
            description: isCompleted
              ? "Consultation completed with specialist."
              : isInProgress
                ? "Your consultation is currently in progress."
                : "Scheduled to begin at your booked appointment time.",
            state: (isCompleted
              ? "completed"
              : isInProgress
                ? "current"
                : "upcoming") as TimelineStepItem["state"],
            timestamp: appointment.completedAt ?? appointment.startedAt,
          },
          {
            id: "prescription",
            label: "Prescription & Notes",
            description: hasPrescription
              ? "Digital prescription is ready to view and download."
              : isCompleted
                ? "Awaiting specialist upload if clinically required."
                : "Issued after consultation completion.",
            state: (hasPrescription
              ? "completed"
              : isCompleted
                ? "current"
                : "upcoming") as TimelineStepItem["state"],
            timestamp: appointment.prescriptionIssuedAt,
          },
        ]),
  ];

  return (
    <DashboardSection
      title="Consultation Timeline"
      description="Authoritative milestones from slot reservation through post-visit care."
    >
      <ol className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;

          return (
            <li key={step.id} className="relative flex items-start gap-3.5">
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="absolute top-7 left-3 h-[calc(100%-0.5rem)] w-px bg-border"
                />
              ) : null}

              <span
                className={cn(
                  "relative z-10 mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border",
                  step.state === "completed"
                    ? "border-success-border bg-success-subtle text-success"
                    : step.state === "current"
                      ? "border-primary/40 bg-accent text-primary"
                      : step.state === "cancelled"
                        ? "border-destructive-border bg-destructive-subtle text-destructive"
                        : "border-border bg-muted text-muted-foreground"
                )}
              >
                {step.state === "completed" ? (
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                ) : step.state === "current" ? (
                  <Clock className="size-3.5" aria-hidden="true" />
                ) : step.state === "cancelled" ? (
                  <XCircle className="size-3.5" aria-hidden="true" />
                ) : (
                  <Circle className="size-3" aria-hidden="true" />
                )}
              </span>

              <div className="min-w-0 flex-1 space-y-0.5 pb-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    {step.label}
                  </p>
                  {step.timestamp ? (
                    <span className="text-xs text-muted-foreground">
                      {formatDate(step.timestamp)}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </DashboardSection>
  );
}
