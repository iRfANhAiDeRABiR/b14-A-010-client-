"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useUpdateUserStatus } from "@/features/admin/hooks/use-admin-users";
import type { AdminUser } from "@/features/admin/types/admin.types";

export interface ReactivateUserDialogProps {
  user: AdminUser | null;
  onClose: () => void;
}

export function ReactivateUserDialog({
  user,
  onClose,
}: ReactivateUserDialogProps) {
  const statusMutation = useUpdateUserStatus();

  const handleConfirm = async () => {
    if (!user) {
      return;
    }

    await statusMutation.mutateAsync({
      userId: user.id,
      payload: {
        status: "active",
      },
    });
    onClose();
  };

  return (
    <ConfirmDialog
      open={Boolean(user)}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      title="Reactivate User Account"
      description={
        user
          ? `Restore full CareSync platform access for ${user.name} (${user.email})? They will regain permission to sign in and use their assigned role.`
          : "Restore account access?"
      }
      confirmLabel={
        statusMutation.isPending ? "Reactivating…" : "Reactivate Account"
      }
      pending={statusMutation.isPending}
      onConfirm={handleConfirm}
    />
  );
}
