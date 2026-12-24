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
import { useUpdateSlot } from "@/features/schedule/hooks/use-update-slot";
import type {
  ConsultationSlot,
  UpdateSlotPayload,
} from "@/features/schedule/types/slot.types";
import {
  extractDhakaHHmm,
  getDhakaTodayDateString,
  getSlotDateInDhaka,
} from "@/features/schedule/utils/schedule-date.utils";
import { isApiClientError } from "@/lib/api";

export interface EditSlotDialogProps {
  slot: ConsultationSlot | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AuthUser | null;
  profile: OperatorProfileRecord | null;
  existingSlots: readonly ConsultationSlot[];
  isCompleteRangeKnown: boolean;
}

export function EditSlotDialog({
  slot,
  open,
  onOpenChange,
  user,
  profile,
  existingSlots,
  isCompleteRangeKnown,
}: EditSlotDialogProps) {
  const { mutateAsync: updateSlot, isPending } = useUpdateSlot();
  const [serverConflictMessage, setServerConflictMessage] = React.useState<
    string | null
  >(null);

  if (!slot) {
    return null;
  }

  const slotDate = getSlotDateInDhaka(slot.startAt) ?? getDhakaTodayDateString();
  const startTime = extractDhakaHHmm(slot.startAt);
  const endTime = extractDhakaHHmm(slot.endAt);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isPending) {
      setServerConflictMessage(null);
      onOpenChange(nextOpen);
    }
  };

  const handleSubmit = async (payload: UpdateSlotPayload) => {
    setServerConflictMessage(null);
    try {
      await updateSlot({ slotId: slot.id, payload });
      onOpenChange(false);
    } catch (error) {
      if (isApiClientError(error)) {
        setServerConflictMessage(error.message);
      } else {
        setServerConflictMessage(
          "Unable to update this consultation slot right now."
        );
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Consultation Slot</DialogTitle>
          <DialogDescription>
            Update the date, consultation hours, fee, or mode for this available
            appointment window.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <SlotForm
            mode="edit"
            user={user}
            profile={profile}
            initialValues={{
              date: slotDate,
              startTime,
              endTime,
              consultationFee: slot.consultationFee,
              consultationMode: slot.consultationMode,
            }}
            existingSlots={existingSlots}
            isCompleteRangeKnown={isCompleteRangeKnown}
            excludeSlotId={slot.id}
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
