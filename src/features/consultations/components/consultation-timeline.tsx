import {
  Activity,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  FileText,
  Pill,
  UserCheck,
  XCircle,
} from "lucide-react";

import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils";

interface ActivityTimelineEvent {
  id: string;
  label: string;
  description: string;
  state: "completed" | "current" | "cancelled" | "upcoming";
  timestamp?: string | null;
  icon: typeof CheckCircle2;
}

export interface ConsultationTimelineProps {
  consultation: OperatorConsultationDetail;
}

export function ConsultationTimeline({
  consultation,
}: ConsultationTimelineProps) {
  const isCancelled = consultation.appointmentStatus === "Cancelled";
  const isPaid = consultation.paymentStatus === "Paid";
  const isConfirmed =
    consultation.appointmentStatus === "Confirmed" ||
    consultation.appointmentStatus === "Completed";
  const isInProgress = consultation.consultationProgress === "In-Progress";
  const isCompleted =
    consultation.appointmentStatus === "Completed" ||
    consultation.consultationProgress === "Completed";
  const hasAttendance = consultation.attendance !== "Not Marked";
  const hasPrescription = Boolean(consultation.hasPrescription);
  const hasNotes = Boolean(consultation.hasConsultationNotes);

  const events: ActivityTimelineEvent[] = [
    {
      id: "booked",
      label: "Appointment Booked",
      description: `${consultation.consultationMode} appointment scheduled (${consultation.appointmentReference}).`,
      state: "completed",
      timestamp: consultation.createdAt,
      icon: CalendarCheck2,
    },
    ...(isCancelled
      ? [
          {
            id: "cancelled",
            label: "Appointment Cancelled",
            description: "Reservation was cancelled before consultation.",
            state: "cancelled" as const,
            timestamp: consultation.cancelledAt ?? consultation.updatedAt,
            icon: XCircle,
          },
        ]
      : [
          {
            id: "paid-confirmed",
            label: "Payment & Confirmation",
            description:
              isPaid && isConfirmed
                ? "Consultation payment verified and slot confirmed."
                : "Awaiting verified payment confirmation.",
            state: (isPaid && isConfirmed
              ? "completed"
              : "current") as ActivityTimelineEvent["state"],
            timestamp: consultation.confirmedAt ?? consultation.paidAt,
            icon: ClipboardCheck,
          },
          {
            id: "attendance",
            label: "Attendance Recorded",
            description: hasAttendance
              ? `Patient marked as ${consultation.attendance}.`
              : "Awaiting attendance check-in.",
            state: (hasAttendance
              ? "completed"
              : isConfirmed
                ? "current"
                : "upcoming") as ActivityTimelineEvent["state"],
            timestamp: consultation.attendanceMarkedAt,
            icon: UserCheck,
          },
          {
            id: "started",
            label: "Consultation Started",
            description:
              isInProgress || isCompleted
                ? "Active clinical session started."
                : "Pending specialist start action.",
            state: (isCompleted
              ? "completed"
              : isInProgress
                ? "current"
                : "upcoming") as ActivityTimelineEvent["state"],
            timestamp: consultation.startedAt,
            icon: Activity,
          },
          {
            id: "prescription",
            label: "Digital Prescription",
            description: hasPrescription
              ? "Digital prescription issued to patient record."
              : "Not issued.",
            state: (hasPrescription
              ? "completed"
              : isInProgress
                ? "current"
                : "upcoming") as ActivityTimelineEvent["state"],
            timestamp: consultation.prescriptionIssuedAt,
            icon: Pill,
          },
          {
            id: "notes",
            label: "Consultation Notes",
            description: hasNotes
              ? "Consultation summary or document attached."
              : "No attachments published.",
            state: (hasNotes
              ? "completed"
              : "upcoming") as ActivityTimelineEvent["state"],
            timestamp: null,
            icon: FileText,
          },
          {
            id: "completed",
            label: "Consultation Completed",
            description: isCompleted
              ? "Consultation closed and finalized."
              : "Finalized after doctor completes consultation.",
            state: (isCompleted
              ? "completed"
              : "upcoming") as ActivityTimelineEvent["state"],
            timestamp: consultation.completedAt,
            icon: CheckCircle2,
          },
        ]),
  ];

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <h3 className="font-heading text-sm font-semibold text-foreground">
        Consultation Activity Timeline
      </h3>

      <ol className="space-y-3.5 pt-1">
        {events.map((event, index) => {
          const isLast = index === events.length - 1;
          const Icon = event.icon;

          return (
            <li key={event.id} className="relative flex items-start gap-3">
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="absolute top-6 left-2.5 h-[calc(100%-0.35rem)] w-px bg-border"
                />
              ) : null}

              <span
                className={cn(
                  "relative z-10 mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border",
                  event.state === "completed"
                    ? "border-success-border bg-success-subtle text-success"
                    : event.state === "current"
                      ? "border-primary/40 bg-accent text-primary"
                      : event.state === "cancelled"
                        ? "border-destructive-border bg-destructive-subtle text-destructive"
                        : "border-border bg-muted text-muted-foreground"
                )}
              >
                {event.state === "completed" ? (
                  <Icon className="size-3" aria-hidden="true" />
                ) : event.state === "current" ? (
                  <Clock className="size-3" aria-hidden="true" />
                ) : event.state === "cancelled" ? (
                  <XCircle className="size-3" aria-hidden="true" />
                ) : (
                  <Circle className="size-2.5" aria-hidden="true" />
                )}
              </span>

              <div className="min-w-0 flex-1 space-y-0.5 pb-0.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-semibold text-foreground">
                    {event.label}
                  </span>
                  {event.timestamp ? (
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(event.timestamp, {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  ) : null}
                </div>
                <p className="text-muted-foreground">{event.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
