"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Loader2, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSaveConsultationNotes } from "@/features/consultation-notes/hooks/use-consultation-notes";
import {
  consultationNotesSchema,
  type ConsultationNotesFormValues,
} from "@/features/consultation-notes/schemas/consultation-notes.schema";
import type { ConsultationNotesTextRecord } from "@/features/consultation-notes/types/consultation-notes.types";

export interface ConsultationNotesEditorProps {
  appointmentId: string;
  initialNotes?: ConsultationNotesTextRecord | null;
  disabled?: boolean;
  onDirtyChange?: (isDirty: boolean) => void;
}

export function ConsultationNotesEditor({
  appointmentId,
  initialNotes,
  disabled = false,
  onDirtyChange,
}: ConsultationNotesEditorProps) {
  const summaryId = React.useId();
  const observationsId = React.useId();
  const instructionsId = React.useId();
  const followUpId = React.useId();
  const visibilityId = React.useId();

  const { mutateAsync: saveNotes, isPending } =
    useSaveConsultationNotes(appointmentId);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<ConsultationNotesFormValues>({
    resolver: zodResolver(consultationNotesSchema),
    defaultValues: {
      consultationSummary: initialNotes?.consultationSummary ?? "",
      clinicalObservations: initialNotes?.clinicalObservations ?? "",
      patientInstructions: initialNotes?.patientInstructions ?? "",
      followUpNotes: initialNotes?.followUpNotes ?? "",
      visibility: initialNotes?.visibility ?? "patient_visible",
    },
  });

  const hydratedSigRef = React.useRef<string>("");

  React.useEffect(() => {
    if (!initialNotes) {
      return;
    }
    const sig = `${initialNotes.updatedAt ?? ""}:${initialNotes.visibility}`;
    if (!isDirty && hydratedSigRef.current !== sig) {
      hydratedSigRef.current = sig;
      reset({
        consultationSummary: initialNotes.consultationSummary ?? "",
        clinicalObservations: initialNotes.clinicalObservations ?? "",
        patientInstructions: initialNotes.patientInstructions ?? "",
        followUpNotes: initialNotes.followUpNotes ?? "",
        visibility: initialNotes.visibility ?? "patient_visible",
      });
    }
  }, [initialNotes, isDirty, reset]);

  React.useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const currentVisibility = useWatch({
    control,
    name: "visibility",
  });

  const onSubmit = handleSubmit(async (values) => {
    const saved = await saveNotes(values);
    reset({
      consultationSummary: saved.consultationSummary,
      clinicalObservations: saved.clinicalObservations ?? "",
      patientInstructions: saved.patientInstructions ?? "",
      followUpNotes: saved.followUpNotes ?? "",
      visibility: saved.visibility,
    });
  });

  return (
    <form
      onSubmit={(event) => {
        void onSubmit(event);
      }}
      className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border/70 pb-3">
        <div className="space-y-0.5">
          <h3 className="font-heading text-sm font-semibold text-foreground">
            Consultation Notes
          </h3>
          <p className="text-xs text-muted-foreground">
            Record consultation observations and patient instructions explicitly entered by the physician.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-border/80 bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground">
        <Eye className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          {currentVisibility === "patient_visible"
            ? "Patient-Visible Mode: Saved notes will appear in the patient's authorized appointment summary."
            : "Draft Mode: Saved as a workspace note and withheld from the patient view until you publish it."}
        </span>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={summaryId} className="text-xs font-semibold">
          Consultation Summary <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id={summaryId}
          rows={3}
          disabled={disabled || isPending}
          placeholder="Enter physician consultation summary..."
          aria-invalid={Boolean(errors.consultationSummary)}
          {...register("consultationSummary")}
        />
        {errors.consultationSummary?.message ? (
          <p className="text-xs text-destructive">
            {errors.consultationSummary.message}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={observationsId} className="text-xs font-semibold">
            Clinical Observations
          </Label>
          <Textarea
            id={observationsId}
            rows={3}
            disabled={disabled || isPending}
            placeholder="Enter consultation findings or observations..."
            {...register("clinicalObservations")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={instructionsId} className="text-xs font-semibold">
            Patient-Facing Instructions
          </Label>
          <Textarea
            id={instructionsId}
            rows={3}
            disabled={disabled || isPending}
            placeholder="Enter follow-up care instructions..."
            {...register("patientInstructions")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={followUpId} className="text-xs font-semibold">
            Follow-Up Notes
          </Label>
          <Textarea
            id={followUpId}
            rows={2}
            disabled={disabled || isPending}
            placeholder="Optional follow-up notes..."
            {...register("followUpNotes")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={visibilityId} className="text-xs font-semibold">
            Note Visibility
          </Label>
          <Select
            value={currentVisibility}
            disabled={disabled || isPending}
            onValueChange={(val) =>
              setValue(
                "visibility",
                val as "patient_visible" | "doctor_draft",
                { shouldDirty: true }
              )
            }
          >
            <SelectTrigger id={visibilityId} className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="patient_visible">
                Share with Patient
              </SelectItem>
              <SelectItem value="doctor_draft">
                Save as Draft Note
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end border-t border-border/70 pt-3">
        <Button
          type="submit"
          size="sm"
          disabled={disabled || isPending}
          className="gap-1.5"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          <span>
            {isPending
              ? "Saving Notes..."
              : currentVisibility === "patient_visible"
                ? "Save & Share Notes"
                : "Save Draft Notes"}
          </span>
        </Button>
      </div>
    </form>
  );
}
