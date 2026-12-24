"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";

export interface NewConversationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function NewConversationDialog({
  open,
  onOpenChange,
  onConfirm,
}: NewConversationDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Start a new conversation?"
      description="Your current conversation will be cleared from this screen."
      confirmLabel="Start New Chat"
      cancelLabel="Cancel"
      onConfirm={() => {
        onConfirm();
        onOpenChange(false);
      }}
    />
  );
}
