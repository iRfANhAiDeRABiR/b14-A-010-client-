"use client";

import * as React from "react";
import { Activity, CheckCircle2, Clock } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { AttendanceBadge } from "@/features/consultations/components/attendance-badge";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import { formatElapsedConsultationTime } from "@/features/consultations/utils/consultation-eligibility.utils";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils";

const WORKFLOW_STEPS = ["Pending", "In-Progress", "Completed"] as const;

export interface ConsultationProgressProps {
  consultation: OperatorConsultationDetail;
}

export function ConsultationProgressCard({
  consultation,
}: ConsultationProgressProps) {
  const [nowMs, setNowMs] = React.useState<number>(() => Date.now());
  const isInProgress = consultation.consultationProgress === "In-Progress";

  React.useEffect(() => {
    if (!isInProgress || !consultation.startedAt) {
      return;
    }

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [consultation.startedAt, isInProgress]);

  const elapsed = isInProgress
    ? formatElapsedConsultationTime(consultation.startedAt, nowMs)
    : null;

  const activeIndex = WORKFLOW_STEPS.indexOf(consultation.consultationProgress);

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-semibold text-foreground">
          Consultation Progress
        </h3>

        {isInProgress && elapsed ? (
          <Badge
            variant="outline"
            className="gap-1.5 border-info-border bg-info-subtle font-mono text-xs text-info"
          >
            <Clock className="size-3.5" aria-hidden="true" />
            <span>Elapsed {elapsed}</span>
          </Badge>
        ) : null}
      </div>

      {/* Explicit 3-Step Workflow Stepper: Pending -> In-Progress -> Completed */}
      <ol
        aria-label="Consultation workflow stage"
        className="grid grid-cols-3 gap-2"
      >
        {WORKFLOW_STEPS.map((step, index) => {
          const isCompletedStage =
            consultation.consultationProgress === "Completed" ||
            index < activeIndex;
          const isCurrentStage = index === activeIndex && !isCompletedStage;

          return (
            <li
              key={step}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center text-xs transition-colors",
                isCompletedStage
                  ? "border-success-border bg-success-subtle/60 text-success"
                  : isCurrentStage
                    ? "border-info-border bg-info-subtle/60 font-semibold text-info"
                    : "border-border bg-muted/25 text-muted-foreground"
              )}
            >
              {isCompletedStage ? (
                <CheckCircle2 className="size-4" aria-hidden="true" />
              ) : isCurrentStage ? (
                <Activity className="size-4" aria-hidden="true" />
              ) : (
                <Clock className="size-4" aria-hidden="true" />
              )}
              <span>{step === "In-Progress" ? "In Progress" : step}</span>
            </li>
          );
        })}
      </ol>

      {/* Independent Status Fields (never merged) */}
      <dl className="space-y-2.5 rounded-xl border border-border/80 bg-muted/25 p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted-foreground">Booking Status</dt>
          <dd>
            <StatusBadge status={consultation.appointmentStatus} />
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted-foreground">Payment Status</dt>
          <dd>
            <StatusBadge status={consultation.paymentStatus} />
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted-foreground">Attendance</dt>
          <dd>
            <AttendanceBadge attendance={consultation.attendance} />
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2">
          <dt className="text-muted-foreground">Consultation Fee</dt>
          <dd className="font-heading font-bold text-foreground tabular-nums">
            {formatCurrency(consultation.consultationFee, {
              currency: consultation.currency || "BDT",
            })}
          </dd>
        </div>
      </dl>
    </div>
  );
}
