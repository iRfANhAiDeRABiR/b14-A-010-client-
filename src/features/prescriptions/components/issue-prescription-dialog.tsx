"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import { formatDate } from "@/utils";

export interface IssuePrescriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  consultation: OperatorConsultationDetail;
  medicineCount: number;
  followUpDate?: string;
  isSubmitting: boolean;
  onConfirmIssue: () => Promise<void>;
}

export function IssuePrescriptionDialog({
  open,
  onOpenChange,
  consultation,
  medicineCount,
  followUpDate,
  isSubmitting,
  onConfirmIssue,
}: IssuePrescriptionDialogProps) {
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
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Issue this prescription?</AlertDialogTitle>
          <AlertDialogDescription>
            Review the prescription information carefully before making it
            available to the patient.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <dl className="space-y-2 rounded-xl border border-border bg-muted/25 p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Patient Name</dt>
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
            <dt className="text-muted-foreground">Prescribing Doctor</dt>
            <dd className="font-medium text-foreground">
              {consultation.doctor.name}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Medication Entries</dt>
            <dd className="font-semibold text-foreground tabular-nums">
              {medicineCount}
            </dd>
          </div>
          {followUpDate?.trim() ? (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Follow-Up Date</dt>
              <dd className="font-medium text-foreground">
                {formatDate(followUpDate)}
              </dd>
            </div>
          ) : null}
        </dl>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>
            Return to Editing
          </AlertDialogCancel>
          <Button
            type="button"
            loading={isSubmitting}
            onClick={() => {
              void onConfirmIssue();
            }}
          >
            Issue Prescription
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
