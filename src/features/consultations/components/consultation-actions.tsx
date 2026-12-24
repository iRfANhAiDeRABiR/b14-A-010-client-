"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardEdit,
  Loader2,
  Lock,
  PlayCircle,
} from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { CompleteConsultationDialog } from "@/features/consultations/components/complete-consultation-dialog";
import { useUpdateConsultationProgress } from "@/features/consultations/hooks/use-consultation-mutations";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import type { ResolvedConsultationPermissions } from "@/features/consultations/utils/consultation-eligibility.utils";

export interface ConsultationActionsProps {
  consultation: OperatorConsultationDetail;
  permissions: ResolvedConsultationPermissions;
  hasUnsavedPrescription: boolean;
  hasUnsavedNotes: boolean;
  hasPendingUpload: boolean;
}

export function ConsultationActions({
  consultation,
  permissions,
  hasUnsavedPrescription,
  hasUnsavedNotes,
  hasPendingUpload,
}: ConsultationActionsProps) {
  const { mutateAsync: updateProgress, isPending } =
    useUpdateConsultationProgress(consultation.id);

  const [startConfirmOpen, setStartConfirmOpen] = React.useState(false);
  const [completeConfirmOpen, setCompleteConfirmOpen] = React.useState(false);

  const isPendingProgress = consultation.consultationProgress === "Pending";
  const isInProgress = consultation.consultationProgress === "In-Progress";
  const isCompleted =
    consultation.appointmentStatus === "Completed" ||
    consultation.consultationProgress === "Completed";

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <h3 className="font-heading text-sm font-semibold text-foreground">
        Consultation Controls
      </h3>

      {isPendingProgress ? (
        <>
          <Button
            type="button"
            disabled={!permissions.canStartConsultation || isPending}
            onClick={() => setStartConfirmOpen(true)}
            aria-label="Start this consultation"
            className="w-full gap-1.5"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <PlayCircle className="size-4" aria-hidden="true" />
            )}
            <span>
              {isPending ? "Starting Consultation..." : "Start Consultation"}
            </span>
          </Button>

          {!permissions.canStartConsultation && permissions.startBlockReason ? (
            <div className="flex items-start gap-2 rounded-xl border border-border/80 bg-muted/35 p-3 text-xs leading-relaxed text-muted-foreground">
              <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>{permissions.startBlockReason}</span>
            </div>
          ) : null}
        </>
      ) : null}

      {isInProgress ? (
        <Button
          type="button"
          disabled={!permissions.canCompleteConsultation || isPending}
          onClick={() => setCompleteConfirmOpen(true)}
          aria-label="Complete consultation"
          className="w-full gap-1.5"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="size-4" aria-hidden="true" />
          )}
          <span>Complete Consultation</span>
        </Button>
      ) : null}

      {isCompleted ? (
        <div className="rounded-xl border border-success-border bg-success-subtle/40 p-3 text-xs font-medium text-success">
          This consultation has been completed.
        </div>
      ) : null}

      {permissions.canEditPrescription || consultation.hasPrescription ? (
        <Button asChild variant="outline" size="sm" className="w-full gap-1.5">
          <Link href={ROUTE_HELPERS.operatorPrescription(consultation.id)}>
            <ClipboardEdit className="size-4" aria-hidden="true" />
            <span>
              {consultation.hasPrescription
                ? "View Issued Prescription"
                : "Open Dedicated Prescription Editor"}
            </span>
          </Link>
        </Button>
      ) : null}

      <ConfirmDialog
        open={startConfirmOpen}
        onOpenChange={setStartConfirmOpen}
        title="Start this consultation?"
        description={`Begin active consultation with ${consultation.patient.name} (${consultation.appointmentReference}). This updates consultation progress from Pending to In-Progress.`}
        confirmLabel="Start Consultation"
        pending={isPending}
        onConfirm={async () => {
          await updateProgress({
            consultationProgress: "In-Progress",
            ...(consultation.version !== undefined &&
            consultation.version !== null
              ? { version: consultation.version }
              : {}),
          });
          setStartConfirmOpen(false);
        }}
      />

      <CompleteConsultationDialog
        open={completeConfirmOpen}
        onOpenChange={setCompleteConfirmOpen}
        consultation={consultation}
        hasUnsavedPrescription={hasUnsavedPrescription}
        hasUnsavedNotes={hasUnsavedNotes}
        hasPendingUpload={hasPendingUpload}
        isSubmitting={isPending}
        onConfirmComplete={async () => {
          await updateProgress({
            consultationProgress: "Completed",
            ...(consultation.version !== undefined &&
            consultation.version !== null
              ? { version: consultation.version }
              : {}),
          });
          setCompleteConfirmOpen(false);
        }}
      />
    </div>
  );
}
