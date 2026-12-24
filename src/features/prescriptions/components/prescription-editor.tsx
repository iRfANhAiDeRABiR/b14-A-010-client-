"use client";

import * as React from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Lock } from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import { IssuePrescriptionDialog } from "@/features/prescriptions/components/issue-prescription-dialog";
import { MedicineFields } from "@/features/prescriptions/components/medicine-fields";
import { PrescriptionActions } from "@/features/prescriptions/components/prescription-actions";
import { PrescriptionHeader } from "@/features/prescriptions/components/prescription-header";
import { PrescriptionPreview } from "@/features/prescriptions/components/prescription-preview";
import { PrescriptionViewer } from "@/features/prescriptions/components/prescription-viewer";
import {
  useIssuePrescription,
  useOperatorPrescription,
  useSavePrescriptionDraft,
} from "@/features/prescriptions/hooks/use-operator-prescription";
import {
  createPrescriptionSchema,
  type PrescriptionFormValues,
} from "@/features/prescriptions/schemas/prescription.schema";
import type {
  PrescriptionPayload,
  PrescriptionRecord,
} from "@/features/prescriptions/types/prescription.types";

function mapRecordToFormValues(
  record: PrescriptionRecord | null
): PrescriptionFormValues {
  if (!record) {
    return {
      clinicalAssessment: "",
      medicines: [],
      additionalInstructions: "",
      followUpDate: "",
      followUpInstructions: "",
    };
  }

  return {
    clinicalAssessment:
      record.clinicalAssessment ?? record.diagnosisSummary ?? "",
    medicines: (record.medications ?? []).map((med) => ({
      name: med.name ?? "",
      strength: med.strength ?? "",
      dose: med.dose ?? med.dosage ?? "",
      frequency: med.frequency ?? "",
      duration: med.duration ?? "",
      route: med.route ?? "",
      instructions: med.instructions ?? "",
    })),
    additionalInstructions:
      record.additionalInstructions ?? record.clinicalInstructions ?? "",
    followUpDate: record.followUpDate ?? "",
    followUpInstructions:
      record.followUpInstructions ?? record.followUpGuidance ?? "",
  };
}

function toPayload(values: PrescriptionFormValues): PrescriptionPayload {
  return {
    clinicalAssessment: values.clinicalAssessment,
    medicines: values.medicines,
    additionalInstructions: values.additionalInstructions,
    followUpDate: values.followUpDate,
    followUpInstructions: values.followUpInstructions,
  };
}

export interface PrescriptionEditorProps {
  consultation: OperatorConsultationDetail;
  canWritePrescription: boolean;
  onDirtyChange?: (isDirty: boolean) => void;
}

export function PrescriptionEditor({
  consultation,
  canWritePrescription,
  onDirtyChange,
}: PrescriptionEditorProps) {
  const assessmentId = React.useId();
  const instructionsId = React.useId();
  const followUpDateId = React.useId();
  const followUpNotesId = React.useId();

  const {
    prescription,
    isPending: isLoadingPrescription,
    isError,
    refetch,
  } = useOperatorPrescription(consultation.id);

  const { mutateAsync: saveDraft, isPending: isSavingDraft } =
    useSavePrescriptionDraft(consultation.id);
  const { mutateAsync: issuePrescription, isPending: isIssuing } =
    useIssuePrescription(consultation.id);

  const [isPreviewMode, setIsPreviewMode] = React.useState(false);
  const [issueDialogOpen, setIssueDialogOpen] = React.useState(false);
  const [pendingIssueValues, setPendingIssueValues] =
    React.useState<PrescriptionFormValues | null>(null);

  const schema = React.useMemo(() => createPrescriptionSchema(), []);

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    trigger,
    formState: { errors, isDirty },
  } = useForm<PrescriptionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: mapRecordToFormValues(null),
  });

  const hydratedSignatureRef = React.useRef<string>("");

  React.useEffect(() => {
    if (!prescription) {
      return;
    }
    const sig = `${prescription.id}:${prescription.updatedAt ?? prescription.issuedAt}:${prescription.status ?? "issued"}`;
    // Preserve active unsaved clinical edits if live query refreshes in background
    if (!isDirty && hydratedSignatureRef.current !== sig) {
      hydratedSignatureRef.current = sig;
      reset(mapRecordToFormValues(prescription));
    }
  }, [isDirty, prescription, reset]);

  React.useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "medicines",
  });

  if (isLoadingPrescription && !prescription) {
    return <Skeleton className="h-72 w-full rounded-2xl" />;
  }

  if (isError) {
    return (
      <DashboardError
        title="Unable to load digital prescription"
        message="We couldn't fetch prescription details for this appointment right now."
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  const isIssued =
    prescription?.status === "issued" ||
    (Boolean(prescription) && prescription?.status !== "draft");

  if (isIssued && prescription) {
    return (
      <div className="space-y-4">
        <PrescriptionHeader
          consultation={consultation}
          prescriptionStatus="issued"
          prescriptionReference={prescription.prescriptionReference}
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-info-border bg-info-subtle/40 p-3.5 text-xs leading-relaxed text-foreground">
          <Lock className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
          <span>
            This prescription has already been issued to the patient record and
            cannot be silently overwritten. You may review the issued document
            or download its authenticated PDF copy below.
          </span>
        </div>

        <PrescriptionViewer prescription={prescription} />
      </div>
    );
  }

  const handleSaveDraft = async () => {
    const valid = await trigger();
    if (!valid) {
      return;
    }
    const saved = await saveDraft(toPayload(getValues()));
    reset(mapRecordToFormValues(saved));
  };

  const handleTogglePreview = async () => {
    if (isPreviewMode) {
      setIsPreviewMode(false);
      return;
    }
    const valid = await trigger();
    if (!valid) {
      return;
    }
    setIsPreviewMode(true);
  };

  const handleRequestIssue = handleSubmit((validValues) => {
    setPendingIssueValues(validValues);
    setIssueDialogOpen(true);
  });

  return (
    <div className="space-y-5">
      <PrescriptionHeader
        consultation={consultation}
        prescriptionStatus={prescription?.status ?? null}
        prescriptionReference={prescription?.prescriptionReference}
      />

      {!canWritePrescription ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-warning-border bg-warning-subtle/45 p-4 text-xs leading-relaxed text-foreground">
          <AlertCircle
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <span>
            Start or hold an active confirmed paid consultation before saving or
            issuing a digital prescription for this appointment.
          </span>
        </div>
      ) : null}

      {isPreviewMode ? (
        <PrescriptionPreview
          consultation={consultation}
          values={getValues()}
          isIssued={false}
          prescriptionReference={prescription?.prescriptionReference}
          onReturnToEditing={() => setIsPreviewMode(false)}
        />
      ) : (
        <form onSubmit={(event) => event.preventDefault()} className="space-y-5">
          {/* Clinical Assessment */}
          <div className="space-y-2 rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <Label htmlFor={assessmentId} className="text-sm font-semibold">
              Clinical Assessment
            </Label>
            <Textarea
              id={assessmentId}
              rows={3}
              disabled={!canWritePrescription || isSavingDraft || isIssuing}
              placeholder="Enter doctor clinical assessment, observations, or diagnosis summary..."
              aria-invalid={Boolean(errors.clinicalAssessment)}
              {...register("clinicalAssessment")}
            />
            {errors.clinicalAssessment?.message ? (
              <p className="text-xs text-destructive">
                {errors.clinicalAssessment.message}
              </p>
            ) : null}
          </div>

          {/* Repeatable Medication Entries (React Hook Form useFieldArray) */}
          <MedicineFields
            fields={fields}
            register={register}
            errors={errors.medicines}
            disabled={!canWritePrescription || isSavingDraft || isIssuing}
            onAdd={() =>
              append({
                name: "",
                strength: "",
                dose: "",
                frequency: "",
                duration: "",
                route: "",
                instructions: "",
              })
            }
            onRemove={(idx) => remove(idx)}
          />

          {/* Additional Instructions & Follow-Up */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="space-y-2 rounded-2xl border border-border bg-card p-5 shadow-2xs">
              <Label htmlFor={instructionsId} className="text-sm font-semibold">
                Additional Instructions
              </Label>
              <Textarea
                id={instructionsId}
                rows={4}
                disabled={!canWritePrescription || isSavingDraft || isIssuing}
                placeholder="Enter doctor-specified dietary, lifestyle, or consultation guidance..."
                {...register("additionalInstructions")}
              />
              {errors.additionalInstructions?.message ? (
                <p className="text-xs text-destructive">
                  {errors.additionalInstructions.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs">
              <div className="space-y-1.5">
                <Label htmlFor={followUpDateId} className="text-sm font-semibold">
                  Follow-up Date (Optional)
                </Label>
                <Input
                  id={followUpDateId}
                  type="date"
                  disabled={!canWritePrescription || isSavingDraft || isIssuing}
                  aria-invalid={Boolean(errors.followUpDate)}
                  {...register("followUpDate")}
                />
                {errors.followUpDate?.message ? (
                  <p className="text-xs text-destructive">
                    {errors.followUpDate.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={followUpNotesId} className="text-sm font-semibold">
                  Follow-up Guidance
                </Label>
                <Textarea
                  id={followUpNotesId}
                  rows={2}
                  disabled={!canWritePrescription || isSavingDraft || isIssuing}
                  placeholder="Enter follow-up guidance for the patient..."
                  {...register("followUpInstructions")}
                />
                {errors.followUpInstructions?.message ? (
                  <p className="text-xs text-destructive">
                    {errors.followUpInstructions.message}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </form>
      )}

      <PrescriptionActions
        isPreviewMode={isPreviewMode}
        isSavingDraft={isSavingDraft}
        isIssuing={isIssuing}
        canEdit={canWritePrescription}
        canIssue={
          canWritePrescription &&
          consultation.permissions?.canIssuePrescription !== false
        }
        onSaveDraft={() => {
          void handleSaveDraft();
        }}
        onTogglePreview={() => {
          void handleTogglePreview();
        }}
        onRequestIssue={() => {
          void handleRequestIssue();
        }}
      />

      <IssuePrescriptionDialog
        open={issueDialogOpen}
        onOpenChange={setIssueDialogOpen}
        consultation={consultation}
        medicineCount={
          pendingIssueValues?.medicines.length ?? getValues("medicines").length
        }
        followUpDate={
          pendingIssueValues?.followUpDate ?? getValues("followUpDate")
        }
        isSubmitting={isIssuing}
        onConfirmIssue={async () => {
          const payloadValues = pendingIssueValues ?? getValues();
          const issued = await issuePrescription(toPayload(payloadValues));
          reset(mapRecordToFormValues(issued));
          setIsPreviewMode(false);
          setIssueDialogOpen(false);
        }}
      />
    </div>
  );
}
