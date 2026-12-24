"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, BadgeCheck, Loader2, ShieldOff } from "lucide-react";
import { useForm } from "react-hook-form";

import { VerificationBadge } from "@/components/doctors/verification-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { useVerifyDoctor } from "@/features/admin/hooks/use-admin-doctors";
import {
  verifyDoctorSchema,
  type VerifyDoctorFormValues,
} from "@/features/admin/schemas/admin.schema";
import type { AdminDoctorItem } from "@/features/admin/types/admin.types";

export interface VerifyDoctorDialogProps {
  doctor: AdminDoctorItem | null;
  onClose: () => void;
}

function VerifyDoctorForm({
  doctor,
  onClose,
}: {
  doctor: AdminDoctorItem;
  onClose: () => void;
}) {
  const verifyMutation = useVerifyDoctor();
  const targetVerified = !doctor.isVerified;
  const canModifyBadge = doctor.applicationStatus === "approved";

  const form = useForm<VerifyDoctorFormValues>({
    resolver: zodResolver(verifyDoctorSchema),
    defaultValues: {
      isVerified: targetVerified,
      reason: "",
    },
  });

  const onSubmit = async (values: VerifyDoctorFormValues) => {
    if (!canModifyBadge) {
      return;
    }

    await verifyMutation.mutateAsync({
      doctorId: doctor.id,
      payload: {
        isVerified: targetVerified,
        reason: values.reason?.trim() || undefined,
      },
    });
    onClose();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-semibold text-foreground">{doctor.name}</p>
            <p className="text-xs text-muted-foreground">
              {doctor.departmentName} · Reg #{doctor.registrationNumber}
            </p>
          </div>
          <VerificationBadge isVerified={doctor.isVerified} variant="inline" />
        </div>
      </div>

      {!canModifyBadge ? (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>Application Approval Required</AlertTitle>
          <AlertDescription>
            Approve {doctor.name}&apos;s specialist application before granting
            or managing their verified trust badge.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            {targetVerified ? (
              <p>
                Granting the <strong className="text-foreground">Verified Badge</strong>{" "}
                displays the CareSync trust seal next to {doctor.name} across
                public specialist search and booking views.
              </p>
            ) : (
              <p>
                Removing the verification badge hides the Verified Specialist
                seal while preserving the specialist&apos;s approved application
                status.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="verify-audit-note">Audit Note (Optional)</Label>
            <Textarea
              id="verify-audit-note"
              rows={2}
              placeholder="Optional note explaining why verification was granted or removed..."
              {...form.register("reason")}
              disabled={verifyMutation.isPending}
            />
          </div>
        </>
      )}

      <DialogFooter className="gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={verifyMutation.isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant={targetVerified ? "default" : "destructive"}
          disabled={!canModifyBadge || verifyMutation.isPending}
        >
          {verifyMutation.isPending ? (
            <>
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : targetVerified ? (
            <>
              <BadgeCheck className="mr-1.5 size-4" aria-hidden="true" />
              Grant Verification Badge
            </>
          ) : (
            <>
              <ShieldOff className="mr-1.5 size-4" aria-hidden="true" />
              Remove Verification Badge
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function VerifyDoctorDialog({
  doctor,
  onClose,
}: VerifyDoctorDialogProps) {
  return (
    <Dialog open={Boolean(doctor)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>
            {doctor?.isVerified
              ? "Remove Verification Badge"
              : "Grant Verification Badge"}
          </DialogTitle>
          <DialogDescription>
            Manage the public CareSync Verified Specialist seal separately from
            onboarding approval.
          </DialogDescription>
        </DialogHeader>

        {doctor ? (
          <VerifyDoctorForm key={doctor.id} doctor={doctor} onClose={onClose} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
