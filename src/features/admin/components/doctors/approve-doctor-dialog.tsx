"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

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
import { useApproveDoctor } from "@/features/admin/hooks/use-admin-doctors";
import {
  approveDoctorSchema,
  type ApproveDoctorFormValues,
} from "@/features/admin/schemas/admin.schema";
import type { AdminDoctorItem } from "@/features/admin/types/admin.types";

export interface ApproveDoctorDialogProps {
  doctor: AdminDoctorItem | null;
  onClose: () => void;
}

function ApproveDoctorForm({
  doctor,
  onClose,
}: {
  doctor: AdminDoctorItem;
  onClose: () => void;
}) {
  const approveMutation = useApproveDoctor();

  const form = useForm<ApproveDoctorFormValues>({
    resolver: zodResolver(approveDoctorSchema),
    defaultValues: {
      reviewedProfile: undefined as unknown as true,
      reviewedRegistration: undefined as unknown as true,
      reviewedDocuments: undefined as unknown as true,
    },
  });

  const [reviewedProfile, reviewedRegistration, reviewedDocuments] = useWatch({
    control: form.control,
    name: ["reviewedProfile", "reviewedRegistration", "reviewedDocuments"],
  });

  const allChecked = Boolean(
    reviewedProfile && reviewedRegistration && reviewedDocuments
  );

  const onSubmit = async () => {
    await approveMutation.mutateAsync({
      doctorId: doctor.id,
      payload: { reviewedChecklist: true },
    });
    onClose();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 text-sm dark:border-emerald-900/50 dark:bg-emerald-950/30">
        <p className="font-semibold text-foreground">{doctor.name}</p>
        <p className="text-xs text-muted-foreground">
          {doctor.professionalTitle} · {doctor.departmentName} · Reg #
          {doctor.registrationNumber}
        </p>
      </div>

      <fieldset className="space-y-3" disabled={approveMutation.isPending}>
        <legend className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Mandatory Clinical Verification Checklist
        </legend>

        <div className="flex items-start gap-2.5 rounded-lg border border-border/70 p-3">
          <input
            id="approve-check-profile"
            type="checkbox"
            {...form.register("reviewedProfile")}
            className="mt-0.5 size-4 rounded border-input accent-primary"
          />
          <Label
            htmlFor="approve-check-profile"
            className="cursor-pointer text-xs leading-relaxed font-normal text-foreground"
          >
            I have reviewed the specialist&apos;s qualifications, experience,
            and clinical department assignment.
          </Label>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-border/70 p-3">
          <input
            id="approve-check-registration"
            type="checkbox"
            {...form.register("reviewedRegistration")}
            className="mt-0.5 size-4 rounded border-input accent-primary"
          />
          <Label
            htmlFor="approve-check-registration"
            className="cursor-pointer text-xs leading-relaxed font-normal text-foreground"
          >
            I have confirmed medical registration number{" "}
            <span className="font-mono font-semibold">
              {doctor.registrationNumber}
            </span>{" "}
            matches the application record.
          </Label>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-border/70 p-3">
          <input
            id="approve-check-documents"
            type="checkbox"
            {...form.register("reviewedDocuments")}
            className="mt-0.5 size-4 rounded border-input accent-primary"
          />
          <Label
            htmlFor="approve-check-documents"
            className="cursor-pointer text-xs leading-relaxed font-normal text-foreground"
          >
            I have inspected the uploaded medical license and supporting
            credential files.
          </Label>
        </div>
      </fieldset>

      <DialogFooter className="gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={approveMutation.isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!allChecked || approveMutation.isPending}
        >
          {approveMutation.isPending ? (
            <>
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
              Approving…
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-1.5 size-4" aria-hidden="true" />
              Approve Doctor Application
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ApproveDoctorDialog({
  doctor,
  onClose,
}: ApproveDoctorDialogProps) {
  return (
    <Dialog open={Boolean(doctor)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Approve Doctor Application</DialogTitle>
          <DialogDescription>
            Confirm all credential checks before approving this specialist for
            CareSync onboarding.
          </DialogDescription>
        </DialogHeader>

        {doctor ? (
          <ApproveDoctorForm key={doctor.id} doctor={doctor} onClose={onClose} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
