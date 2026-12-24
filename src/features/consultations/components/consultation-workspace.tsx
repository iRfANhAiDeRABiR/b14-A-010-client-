"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ROUTE_HELPERS } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ConsultationNotesEditor } from "@/features/consultation-notes/components/consultation-notes-editor";
import { DocumentList } from "@/features/consultation-notes/components/document-list";
import { DocumentUploader } from "@/features/consultation-notes/components/document-uploader";
import { AttendanceSelector } from "@/features/consultations/components/attendance-selector";
import { ConsultationActions } from "@/features/consultations/components/consultation-actions";
import { ConsultationMeeting } from "@/features/consultations/components/consultation-meeting";
import { ConsultationProgressCard } from "@/features/consultations/components/consultation-progress";
import { ConsultationWorkspaceSkeleton } from "@/features/consultations/components/consultation-skeleton";
import { ConsultationTimeline } from "@/features/consultations/components/consultation-timeline";
import { PatientMedicalHistory } from "@/features/consultations/components/patient-medical-history";
import { PatientSummary } from "@/features/consultations/components/patient-summary";
import { PatientSymptoms } from "@/features/consultations/components/patient-symptoms";
import { useOperatorAppointmentDetails } from "@/features/consultations/hooks/use-operator-appointments";
import { resolveConsultationPermissions } from "@/features/consultations/utils/consultation-eligibility.utils";
import { useOperatorProfile } from "@/features/operator/hooks/use-operator-profile";
import { PrescriptionEditor } from "@/features/prescriptions/components/prescription-editor";
import { VerificationRestriction } from "@/features/schedule/components/verification-restriction";
import { getSlotDateInDhaka } from "@/features/schedule/utils/schedule-date.utils";
import { resolveOperatorScheduleEligibility } from "@/features/schedule/utils/slot-validation";

export interface ConsultationWorkspaceProps {
  appointmentId: string;
}

export function ConsultationWorkspace({
  appointmentId,
}: ConsultationWorkspaceProps) {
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
    enablePolling: true,
  });

  const [activeTab, setActiveTab] = React.useState("overview");
  const [hasUnsavedPrescription, setHasUnsavedPrescription] =
    React.useState(false);
  const [hasUnsavedNotes, setHasUnsavedNotes] = React.useState(false);
  const [hasPendingUpload, setHasPendingUpload] = React.useState(false);
  const [discardDialogOpen, setDiscardDialogOpen] = React.useState(false);

  const hasAnyUnsavedWork =
    hasUnsavedPrescription || hasUnsavedNotes || hasPendingUpload;

  if (isProfilePending) {
    return <ConsultationWorkspaceSkeleton />;
  }

  if (isProfileError) {
    return (
      <DashboardError
        title="Unable to verify specialist eligibility"
        message="We couldn't check your verification profile right now. Please retry."
        onRetry={() => {
          void refetchProfile();
        }}
      />
    );
  }

  if (!eligibility.canManageSlots) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          title="Consultation Workspace"
          description="Verify your CareSync practitioner credentials before opening patient consultations."
          actions={
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href={ROUTE_HELPERS.operatorQueueDate()}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Back to Queue</span>
              </Link>
            </Button>
          }
        />
        <VerificationRestriction eligibility={eligibility} />
      </div>
    );
  }

  if (isConsultationPending && !consultation) {
    return <ConsultationWorkspaceSkeleton />;
  }

  if (isConsultationError) {
    const status = consultationError?.status ?? 0;

    if (status === 403 || status === 401) {
      return (
        <div className="space-y-6">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-destructive-border bg-card p-8 text-center shadow-2xs">
            <span className="mb-3 inline-flex size-12 items-center justify-center rounded-full bg-destructive-subtle text-destructive">
              <ShieldAlert className="size-6" aria-hidden="true" />
            </span>
            <h1 className="font-heading text-xl font-bold text-foreground">
              Access Denied
            </h1>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {consultationError?.message ||
                "You do not have permission to access this consultation record."}
            </p>
            <Button asChild size="sm" variant="outline" className="mt-5 gap-1.5">
              <Link href={ROUTE_HELPERS.operatorQueueDate()}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Return to My Patients Queue</span>
              </Link>
            </Button>
          </div>
        </div>
      );
    }

    return (
      <DashboardError
        title={
          status === 404
            ? "Consultation not found"
            : "Unable to load consultation workspace"
        }
        message={
          consultationError?.message ||
          "We couldn't retrieve this patient consultation right now."
        }
        onRetry={
          status === 404
            ? undefined
            : () => {
                void refetchConsultation();
              }
        }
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

  const dateStr = getSlotDateInDhaka(consultation.startAt);
  const backHref = ROUTE_HELPERS.operatorQueueDate(dateStr);

  const handleBackNavigation = () => {
    if (hasAnyUnsavedWork) {
      setDiscardDialogOpen(true);
      return;
    }
    router.push(backHref);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={consultation.patient.name}
        description={`Consultation Reference: ${consultation.appointmentReference}`}
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={consultation.consultationProgress} />
            {consultation.isDemoPreview ? (
              <Badge
                variant="outline"
                className="border-warning-border bg-warning-subtle text-xs text-warning"
              >
                Development Preview
              </Badge>
            ) : null}
          </div>
        }
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBackNavigation}
            className="gap-1.5"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Queue</span>
          </Button>
        }
      />

      {/* Responsive Clinical Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Clinical Workspace (Left 65–70%) */}
        <div className="space-y-6 lg:col-span-8">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-5"
          >
            <TabsList className="grid h-auto w-full grid-cols-3 rounded-xl border border-border bg-muted/40 p-1">
              <TabsTrigger value="overview" className="py-2 text-xs sm:text-sm">
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="prescription"
                className="py-2 text-xs sm:text-sm"
              >
                Prescription
              </TabsTrigger>
              <TabsTrigger value="notes" className="py-2 text-xs sm:text-sm">
                Consultation Notes
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <PatientSummary consultation={consultation} />
              <PatientSymptoms consultation={consultation} />
              <PatientMedicalHistory consultation={consultation} />
              <ConsultationTimeline consultation={consultation} />
            </TabsContent>

            <TabsContent value="prescription" className="space-y-6">
              <PrescriptionEditor
                consultation={consultation}
                canWritePrescription={permissions.canEditPrescription}
                onDirtyChange={setHasUnsavedPrescription}
              />
            </TabsContent>

            <TabsContent value="notes" className="space-y-6">
              <ConsultationNotesEditor
                appointmentId={consultation.id}
                initialNotes={consultation.clinicalNotes ?? null}
                disabled={!permissions.canEditNotes}
                onDirtyChange={setHasUnsavedNotes}
              />

              <DocumentUploader
                appointmentId={consultation.id}
                disabled={!permissions.canEditNotes}
                onPendingChange={setHasPendingUpload}
              />

              <DocumentList appointmentId={consultation.id} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Consultation Controls & Status Rail (Right 30–35%) */}
        <aside
          aria-label="Consultation controls and workflow status"
          className="space-y-5 lg:col-span-4"
        >
          <ConsultationProgressCard consultation={consultation} />

          <AttendanceSelector
            consultation={consultation}
            canUpdateAttendance={permissions.canUpdateAttendance}
            blockReason={permissions.attendanceBlockReason}
          />

          <ConsultationMeeting
            consultation={consultation}
            canAccessMeeting={permissions.canAccessMeeting}
            blockReason={permissions.meetingBlockReason}
          />

          <ConsultationActions
            consultation={consultation}
            permissions={permissions}
            hasUnsavedPrescription={hasUnsavedPrescription}
            hasUnsavedNotes={hasUnsavedNotes}
            hasPendingUpload={hasPendingUpload}
          />
        </aside>
      </div>

      <ConfirmDialog
        open={discardDialogOpen}
        onOpenChange={setDiscardDialogOpen}
        title="Leave with unsaved changes?"
        description="You have unsaved prescription changes, notes, or pending attachments. Leaving this workspace will discard unsaved form edits."
        confirmLabel="Discard & Return"
        cancelLabel="Stay in Workspace"
        variant="destructive"
        onConfirm={() => {
          setDiscardDialogOpen(false);
          router.push(backHref);
        }}
      />
    </div>
  );
}
