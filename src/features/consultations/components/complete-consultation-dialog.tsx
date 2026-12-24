"use client";

import { AlertTriangle } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AttendanceBadge } from "@/features/consultations/components/attendance-badge";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";

export interface CompleteConsultationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  consultation: OperatorConsultationDetail;
  hasUnsavedPrescription: boolean;
  hasUnsavedNotes: boolean;
  hasPendingUpload: boolean;
  isSubmitting: boolean;
  onConfirmComplete: () => Promise<void>;
}

export function CompleteConsultationDialog({
  open,
  onOpenChange,
  consultation,
  hasUnsavedPrescription,
  hasUnsavedNotes,
  hasPendingUpload,
  isSubmitting,
  onConfirmComplete,
}: CompleteConsultationDialogProps) {
  const hasWarnings =
    hasUnsavedPrescription || hasUnsavedNotes || hasPendingUpload;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (isSubmitting && !next) {
          return;
        }
        onOpenChange(next);
      }}
    >
      <AlertDialogContent className="sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>Complete this consultation?</AlertDialogTitle>
          <AlertDialogDescription>
            Review your consultation documentation before marking this
            appointment as completed.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <dl className="space-y-2 rounded-xl border border-border bg-muted/25 p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Patient</dt>
            <dd className="font-semibold text-foreground">
              {consultation.patient.name}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Appointment Reference</dt>
            <dd className="font-mono font-medium text-foreground">
              {consultation.appointmentReference}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Consultation Mode</dt>
            <dd className="font-medium text-foreground">
              {consultation.consultationMode}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Attendance</dt>
            <dd>
              <AttendanceBadge attendance={consultation.attendance} />
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Digital Prescription</dt>
            <dd>
              {consultation.hasPrescription ? (
                <Badge
                  variant="outline"
                  className="border-success-border bg-success-subtle text-[11px] text-success"
                >
                  Issued
                </Badge>
              ) : consultation.prescriptionStatus === "draft" ? (
                <Badge
                  variant="outline"
                  className="border-warning-border bg-warning-subtle text-[11px] text-warning"
                >
                  Draft Saved
                </Badge>
              ) : (
                <Badge variant="outline" className="text-[11px]">
                  Not Issued
                </Badge>
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Consultation Notes</dt>
            <dd className="font-medium text-foreground">
              {consultation.hasConsultationNotes
                ? "Saved / Attached"
                : "None attached"}
            </dd>
          </div>
        </dl>

        {hasWarnings ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-warning-border bg-warning-subtle/50 p-3.5 text-xs leading-relaxed text-foreground">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold">Unsaved workspace items detected:</p>
              <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                {hasUnsavedPrescription ? (
                  <li>Unsaved prescription changes have not been saved or issued.</li>
                ) : null}
                {hasUnsavedNotes ? (
                  <li>Unsaved consultation notes have not been saved yet.</li>
                ) : null}
                {hasPendingUpload ? (
                  <li>A selected medical document has not finished uploading.</li>
                ) : null}
              </ul>
            </div>
          </div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>
            Return to Consultation
          </AlertDialogCancel>
          <Button
            type="button"
            loading={isSubmitting}
            onClick={() => {
              void onConfirmComplete();
            }}
          >
            Complete Consultation
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
