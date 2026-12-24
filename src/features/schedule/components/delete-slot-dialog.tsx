"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDeleteSlot } from "@/features/schedule/hooks/use-delete-slot";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  extractDhakaHHmm,
  formatDhakaShortDate,
  formatHHmmRange12h,
  getSlotDateInDhaka,
} from "@/features/schedule/utils/schedule-date.utils";
import { formatCurrency } from "@/utils";

export interface DeleteSlotDialogProps {
  slot: ConsultationSlot | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteSlotDialog({
  slot,
  open,
  onOpenChange,
}: DeleteSlotDialogProps) {
  const { mutateAsync: deleteSlot, isPending } = useDeleteSlot();

  if (!slot) {
    return null;
  }

  const slotDate = getSlotDateInDhaka(slot.startAt);
  const startHHmm = extractDhakaHHmm(slot.startAt);
  const endHHmm = extractDhakaHHmm(slot.endAt);
  const formattedTime = formatHHmmRange12h(startHHmm, endHHmm);
  const formattedFee = formatCurrency(slot.consultationFee);
  const dateText = slotDate ? formatDhakaShortDate(slotDate) : "scheduled date";

  const handleConfirmDelete = async () => {
    try {
      await deleteSlot({ slotId: slot.id });
      onOpenChange(false);
    } catch {
      // Error notification & 409 refresh handled inside useDeleteSlot
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) {
          onOpenChange(nextOpen);
        }
      }}
      title="Delete this consultation slot?"
      description={`This available appointment time (${dateText}, ${formattedTime}, ${slot.consultationMode}, ${formattedFee}) will be removed from your public schedule.`}
      confirmLabel={isPending ? "Removing..." : "Delete Slot"}
      cancelLabel="Keep Slot"
      variant="destructive"
      pending={isPending}
      onConfirm={handleConfirmDelete}
    />
  );
}
