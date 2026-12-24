"use client";

import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Loader2, ShieldCheck, Video } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_CONSULTATION_FEE_BDT } from "@/constants/schedule";
import { ConsultationModeSelector } from "@/features/appointments/components/consultation-mode-selector";
import type { AuthUser } from "@/features/auth/types/auth.types";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";
import { ScheduleConflictAlert } from "@/features/schedule/components/schedule-conflict-alert";
import { ScheduleTimePicker } from "@/features/schedule/components/time-picker";
import {
  createSlotFormSchema,
  type SlotFormValues,
} from "@/features/schedule/schemas/slot.schema";
import type {
  ConsultationSlot,
  CreateSlotPayload,
} from "@/features/schedule/types/slot.types";
import { getDhakaTodayDateString } from "@/features/schedule/utils/schedule-date.utils";
import { findSlotOverlapConflict } from "@/features/schedule/utils/slot-collision";
import type { ConsultationMode } from "@/types";

const DEFAULT_SUPPORTED_MODES: ConsultationMode[] = ["In-Person", "Online"];

export interface SlotFormProps {
  mode: "create" | "edit";
  user: AuthUser | null;
  profile: OperatorProfileRecord | null;
  initialValues: CreateSlotPayload;
  existingSlots: readonly ConsultationSlot[];
  isCompleteRangeKnown: boolean;
  excludeSlotId?: string;
  isSubmitting: boolean;
  serverErrorMessage?: string | null;
  onSubmit: (payload: CreateSlotPayload) => Promise<void>;
  onCancel: () => void;
}

export function SlotForm({
  mode,
  user,
  profile,
  initialValues,
  existingSlots,
  isCompleteRangeKnown,
  excludeSlotId,
  isSubmitting,
  serverErrorMessage,
  onSubmit,
  onCancel,
}: SlotFormProps) {
  const todayDhaka = getDhakaTodayDateString();
  const dateInputId = React.useId();
  const feeInputId = React.useId();

  const profileConsultationModes = profile?.consultationModes;
  const supportedModes = React.useMemo<ConsultationMode[]>(
    () =>
      profileConsultationModes && profileConsultationModes.length > 0
        ? profileConsultationModes
        : DEFAULT_SUPPORTED_MODES,
    [profileConsultationModes]
  );

  const schema = React.useMemo(
    () => createSlotFormSchema({ supportedModes }),
    [supportedModes]
  );

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SlotFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });

  const watchedDate = useWatch({ control, name: "date" });
  const watchedStart = useWatch({ control, name: "startTime" });
  const watchedEnd = useWatch({ control, name: "endTime" });
  const watchedMode = useWatch({ control, name: "consultationMode" });

  const localOverlap = React.useMemo(
    () =>
      findSlotOverlapConflict({
        date: watchedDate,
        startTime: watchedStart,
        endTime: watchedEnd,
        existingSlots,
        excludeSlotId,
      }),
    [excludeSlotId, existingSlots, watchedDate, watchedEnd, watchedStart]
  );

  const doctorName = user?.name?.trim() || "Authenticated Specialist";
  const clinicAffiliation =
    profile?.clinicName?.trim() ||
    (profile?.city ? `Practice in ${profile.city}` : "CareSync Affiliated Practice");

  const handleFormSubmit = async (values: SlotFormValues) => {
    if (localOverlap.hasConflict) {
      return;
    }

    await onSubmit({
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      consultationFee: values.consultationFee,
      consultationMode: values.consultationMode,
    });
  };

  const conflictBannerText = serverErrorMessage || localOverlap.message || null;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Automatic Read-Only Authenticated Doctor Identity */}
      <div className="rounded-xl border border-border bg-muted/35 p-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
              Doctor Information (Session Verified)
            </p>
            <p className="font-heading text-sm font-semibold text-foreground">
              {doctorName}
            </p>
            <p className="text-xs text-muted-foreground">
              {profile?.professionalTitle || profile?.specialization || "Specialist"}
              {profile?.departmentName ? ` · ${profile.departmentName}` : ""}
            </p>
          </div>

          {profile?.isVerified ? (
            <Badge
              variant="outline"
              className="gap-1 border-primary/25 bg-accent/70 text-[11px] text-primary"
            >
              <ShieldCheck className="size-3" aria-hidden="true" />
              <span>Verified</span>
            </Badge>
          ) : null}
        </div>

        <p className="mt-2 flex items-center gap-1.5 border-t border-border/70 pt-2 text-xs text-muted-foreground">
          <Building2 className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>{clinicAffiliation}</span>
        </p>
      </div>

      {/* Consultation Date */}
      <div className="space-y-1.5">
        <Label htmlFor={dateInputId} className="text-sm font-medium">
          Consultation Date (Asia/Dhaka) <span className="text-destructive">*</span>
        </Label>
        <Input
          id={dateInputId}
          type="date"
          min={todayDhaka}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.date) || Boolean(conflictBannerText)}
          {...register("date")}
        />
        {errors.date?.message ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.date.message}
          </p>
        ) : null}
      </div>

      {/* Start & End Time Picker + Auto Duration */}
      <ScheduleTimePicker
        startTime={watchedStart}
        endTime={watchedEnd}
        startError={errors.startTime?.message}
        endError={errors.endTime?.message}
        hasConflict={Boolean(conflictBannerText)}
        disabled={isSubmitting}
        onStartTimeChange={(val) =>
          setValue("startTime", val, { shouldValidate: true, shouldDirty: true })
        }
        onEndTimeChange={(val) =>
          setValue("endTime", val, { shouldValidate: true, shouldDirty: true })
        }
      />

      {/* Live Overlap or Incomplete Schedule Feedback */}
      {conflictBannerText ? (
        <ScheduleConflictAlert message={conflictBannerText} tone="conflict" />
      ) : !isCompleteRangeKnown ? (
        <ScheduleConflictAlert
          message="Availability will be confirmed when you save."
          tone="info"
        />
      ) : null}

      {/* Consultation Fee (BDT) */}
      <div className="space-y-1.5">
        <Label htmlFor={feeInputId} className="text-sm font-medium">
          Consultation Fee (BDT) <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-muted-foreground"
          >
            ৳
          </span>
          <Input
            id={feeInputId}
            type="number"
            inputMode="numeric"
            min={0}
            max={MAX_CONSULTATION_FEE_BDT}
            step={1}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.consultationFee)}
            className="pl-8 tabular-nums"
            {...register("consultationFee", { valueAsNumber: true })}
          />
        </div>
        {errors.consultationFee?.message ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.consultationFee.message}
          </p>
        ) : null}
      </div>

      {/* Consultation Mode Selection */}
      <div className="space-y-2">
        <Controller
          control={control}
          name="consultationMode"
          render={({ field }) => (
            <ConsultationModeSelector
              supportedModes={supportedModes}
              selectedMode={field.value}
              onSelectMode={(nextMode) => field.onChange(nextMode)}
            />
          )}
        />
        {errors.consultationMode?.message ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.consultationMode.message}
          </p>
        ) : null}

        {watchedMode === "Online" ? (
          <p className="flex items-start gap-2 rounded-lg border border-border/80 bg-accent/40 px-3 py-2 text-xs text-muted-foreground">
            <Video className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              CareSync automatically secures video consultation links after a
              patient confirms payment. You do not need to enter a meeting URL here.
            </span>
          </p>
        ) : (
          <p className="flex items-start gap-2 rounded-lg border border-border/80 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
            <Building2 className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Patients will visit your verified clinic affiliation:{" "}
              <strong className="text-foreground">{clinicAffiliation}</strong>.
            </span>
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border/80 pt-3">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={isSubmitting || Boolean(localOverlap.hasConflict)}
          className="gap-1.5"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          <span>
            {isSubmitting
              ? mode === "create"
                ? "Creating..."
                : "Saving Changes..."
              : mode === "create"
                ? "Create Slot"
                : "Save Changes"}
          </span>
        </Button>
      </div>
    </form>
  );
}
