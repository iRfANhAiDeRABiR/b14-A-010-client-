"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AuthUser } from "@/features/auth/types/auth.types";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";
import { SlotForm } from "@/features/schedule/components/slot-form";
import { useCreateSlot } from "@/features/schedule/hooks/use-create-slot";
import type {
  ConsultationSlot,
  CreateSlotPayload,
} from "@/features/schedule/types/slot.types";
import {
  addMinutesToHHmm,
  getDhakaTodayDateString,
} from "@/features/schedule/utils/schedule-date.utils";
import { isApiClientError } from "@/lib/api";
import type { ConsultationMode } from "@/types";

export interface CreateSlotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AuthUser | null;
  profile: OperatorProfileRecord | null;
  prefillDate?: string;
  prefillStartTime?: string;
  existingSlots: readonly ConsultationSlot[];
  isCompleteRangeKnown: boolean;
}

export function CreateSlotDialog({
  open,
  onOpenChange,
  user,
  profile,
  prefillDate,
  prefillStartTime,
  existingSlots,
  isCompleteRangeKnown,
}: CreateSlotDialogProps) {
  const { mutateAsync: createSlot, isPending } = useCreateSlot();
  const [serverConflictMessage, setServerConflictMessage] = React.useState<
    string | null
  >(null);

  const todayDhaka = getDhakaTodayDateString();
  const defaultDate =
    prefillDate && prefillDate >= todayDhaka ? prefillDate : todayDhaka;
  const defaultStart = prefillStartTime || "09:00";
  const defaultEnd = addMinutesToHHmm(defaultStart, 30) ?? "09:30";
  const defaultMode: ConsultationMode =
    profile?.consultationModes?.[0] ?? "In-Person";
  const defaultFee =
    typeof profile?.consultationFee === "number" &&
    profile.consultationFee >= 0
      ? profile.consultationFee
      : 1000;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isPending) {
      setServerConflictMessage(null);
      onOpenChange(nextOpen);
    }
  };

  const handleSubmit = async (payload: CreateSlotPayload) => {
    setServerConflictMessage(null);
    try {
      await createSlot(payload);
      onOpenChange(false);
    } catch (error) {
      if (isApiClientError(error)) {
        setServerConflictMessage(error.message);
      } else {
        setServerConflictMessage(
          "Unable to create consultation slot right now. Please try again."
        );
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Create Consultation Slot</DialogTitle>
          <DialogDescription>
            Set your consultation date, time, fee and appointment mode.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <SlotForm
            mode="create"
            user={user}
            profile={profile}
            initialValues={{
              date: defaultDate,
              startTime: defaultStart,
              endTime: defaultEnd,
              consultationFee: defaultFee,
              consultationMode: defaultMode,
            }}
            existingSlots={existingSlots}
            isCompleteRangeKnown={isCompleteRangeKnown}
            isSubmitting={isPending}
            serverErrorMessage={serverConflictMessage}
            onSubmit={handleSubmit}
            onCancel={() => handleOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
