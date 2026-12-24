"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, XCircle } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DOCTOR_REJECTION_REASON_OPTIONS } from "@/constants/admin";
import { useRejectDoctor } from "@/features/admin/hooks/use-admin-doctors";
import {
  rejectDoctorSchema,
  type RejectDoctorFormValues,
} from "@/features/admin/schemas/admin.schema";
import type { AdminDoctorItem } from "@/features/admin/types/admin.types";

export interface RejectDoctorDialogProps {
  doctor: AdminDoctorItem | null;
  onClose: () => void;
}

function RejectDoctorForm({
  doctor,
  onClose,
}: {
  doctor: AdminDoctorItem;
  onClose: () => void;
}) {
  const rejectMutation = useRejectDoctor();

  const form = useForm<RejectDoctorFormValues>({
    resolver: zodResolver(rejectDoctorSchema),
    defaultValues: {
      presetReason: "",
      reason: "",
    },
  });

  const reasonValue = useWatch({
    control: form.control,
    name: "reason",
  });

  const handlePresetChange = (value: string) => {
    form.setValue("presetReason", value, { shouldDirty: true });
    if (value && value !== "Other") {
      form.setValue(
        "reason",
        `${value}. Please review the flagged item and upload updated supporting documents.`,
        { shouldValidate: true, shouldDirty: true }
      );
    }
  };

  const onSubmit = async (values: RejectDoctorFormValues) => {
    await rejectMutation.mutateAsync({
      doctorId: doctor.id,
      payload: { reason: values.reason.trim() },
    });
    onClose();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3.5 text-sm dark:border-rose-900/50 dark:bg-rose-950/30">
        <p className="font-semibold text-foreground">{doctor.name}</p>
        <p className="text-xs text-muted-foreground">
          {doctor.professionalTitle} · Reg #{doctor.registrationNumber}
        </p>
      </div>

      {doctor.isVerified ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>
            Rejecting this profile will also clear its active verification
            badge until re-approved.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="rejection-preset-select">
          Common Rejection Template (Optional)
        </Label>
        <select
          id="rejection-preset-select"
          value={form.getValues("presetReason") || ""}
          onChange={(e) => handlePresetChange(e.target.value)}
          disabled={rejectMutation.isPending}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
        >
          <option value="">Choose a quick reason template…</option>
          {DOCTOR_REJECTION_REASON_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="doctor-rejection-reason">
            Rejection Feedback for Applicant
          </Label>
          <span className="text-[11px] text-muted-foreground">
            {(reasonValue ?? "").trim().length} / 1000
          </span>
        </div>
        <Textarea
          id="doctor-rejection-reason"
          rows={4}
          placeholder="Explain clearly what registration proof or document is missing or invalid (minimum 10 characters)..."
          {...form.register("reason")}
          disabled={rejectMutation.isPending}
        />
        {form.formState.errors.reason ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {form.formState.errors.reason.message}
          </p>
        ) : null}
      </div>

      <DialogFooter className="gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={rejectMutation.isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="destructive"
          disabled={rejectMutation.isPending}
        >
          {rejectMutation.isPending ? (
            <>
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
              Submitting…
            </>
          ) : (
            <>
              <XCircle className="mr-1.5 size-4" aria-hidden="true" />
              Reject Application
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RejectDoctorDialog({
  doctor,
  onClose,
}: RejectDoctorDialogProps) {
  return (
    <Dialog open={Boolean(doctor)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Reject Doctor Application</DialogTitle>
          <DialogDescription>
            Provide actionable, clear feedback so the applicant understands why
            their credential review was declined.
          </DialogDescription>
        </DialogHeader>

        {doctor ? (
          <RejectDoctorForm key={doctor.id} doctor={doctor} onClose={onClose} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
