"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PrescriptionEditorSkeleton } from "@/features/consultations/components/consultation-skeleton";
import { useOperatorAppointmentDetails } from "@/features/consultations/hooks/use-operator-appointments";
import { resolveConsultationPermissions } from "@/features/consultations/utils/consultation-eligibility.utils";
import { useOperatorProfile } from "@/features/operator/hooks/use-operator-profile";
import { PrescriptionEditor } from "@/features/prescriptions/components/prescription-editor";
import { VerificationRestriction } from "@/features/schedule/components/verification-restriction";
import { resolveOperatorScheduleEligibility } from "@/features/schedule/utils/slot-validation";

export interface DedicatedPrescriptionWorkspaceProps {
  appointmentId: string;
}

export function DedicatedPrescriptionWorkspace({
  appointmentId,
}: DedicatedPrescriptionWorkspaceProps) {
  const router = useRouter();
  const { user } = useAuth();
  const {
    operatorProfile,
    isPending: isProfilePending,
    isError: isProfileError,
    refetch: refetchProfile,
  } = useOperatorProfile();

  const eligibility = React.useMemo(
    () =>
      resolveOperatorScheduleEligibility({
        user,
        profile: operatorProfile,
      }),
    [operatorProfile, user]
  );

  const {
    consultation,
    isPending: isConsultationPending,
    isError: isConsultationError,
    error: consultationError,
    refetch: refetchConsultation,
  } = useOperatorAppointmentDetails(appointmentId, {
    enabled: !isProfilePending && eligibility.canManageSlots,
    enablePolling: false,
  });

  const [isDirty, setIsDirty] = React.useState(false);
  const [discardOpen, setDiscardOpen] = React.useState(false);

  if (isProfilePending || (eligibility.canManageSlots && isConsultationPending && !consultation)) {
    return <PrescriptionEditorSkeleton />;
  }

  if (isProfileError) {
    return (
      <DashboardError
        title="Unable to verify specialist eligibility"
        message="We couldn't verify your practitioner profile right now."
        onRetry={() => {
          void refetchProfile();
        }}
      />
    );
  }

  if (!eligibility.canManageSlots) {
    return <VerificationRestriction eligibility={eligibility} />;
  }

  if (isConsultationError) {
    const status = consultationError?.status ?? 0;

    if (status === 401 || status === 403) {
      return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-destructive-border bg-card p-8 text-center">
          <span className="mb-3 inline-flex size-12 items-center justify-center rounded-full bg-destructive-subtle text-destructive">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </span>
          <h1 className="font-heading text-xl font-bold text-foreground">
            Access Denied
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {consultationError?.message ||
              "You do not have permission to write or inspect prescriptions for this appointment."}
          </p>
          <Button asChild size="sm" variant="outline" className="mt-5 gap-1.5">
            <Link href={ROUTE_HELPERS.operatorQueueDate()}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Return to Patient Queue</span>
            </Link>
          </Button>
        </div>
      );
    }

    return (
      <DashboardError
        title="Unable to open digital prescription editor"
        message={
          consultationError?.message ||
          "We couldn't retrieve this consultation right now."
        }
        onRetry={() => {
          void refetchConsultation();
        }}
        homeHref={ROUTE_HELPERS.operatorQueueDate()}
        homeLabel="Return to Patient Queue"
      />
    );
  }

  if (!consultation) {
    return null;
  }

  const permissions = resolveConsultationPermissions({
    detail: consultation,
    user,
    profile: operatorProfile,
  });

  const backToConsultationHref =
    ROUTE_HELPERS.operatorConsultation(consultation.id);

  const handleBack = () => {
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    router.push(backToConsultationHref);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Digital Prescription Editor"
        description={`Patient: ${consultation.patient.name} · Ref: ${consultation.appointmentReference}`}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="gap-1.5"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Consultation</span>
          </Button>
        }
      />

      <PrescriptionEditor
        consultation={consultation}
        canWritePrescription={permissions.canEditPrescription}
        onDirtyChange={setIsDirty}
      />

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title="Leave without saving prescription?"
        description="You have unsaved medication or instruction edits in the editor. Returning now will discard those unsaved changes."
        confirmLabel="Discard Changes"
        cancelLabel="Stay in Editor"
        variant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          router.push(backToConsultationHref);
        }}
      />
    </div>
  );
}
