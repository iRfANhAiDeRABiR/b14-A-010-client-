"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useUpdateDepartment } from "@/features/admin/hooks/use-admin-departments";
import type { AdminDepartment } from "@/features/admin/types/admin.types";

export interface DepartmentStatusDialogProps {
  department: AdminDepartment | null;
  onClose: () => void;
}

export function DepartmentStatusDialog({
  department,
  onClose,
}: DepartmentStatusDialogProps) {
  const updateMutation = useUpdateDepartment();
  const isCurrentlyActive = department ? department.isActive !== false : true;
  const targetActive = !isCurrentlyActive;

  const handleConfirm = async () => {
    if (!department) {
      return;
    }

    await updateMutation.mutateAsync({
      departmentId: department.id,
      payload: { isActive: targetActive },
    });
    onClose();
  };

  const assignedCount = department?.doctorCount ?? 0;

  return (
    <ConfirmDialog
      open={Boolean(department)}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      title={
        isCurrentlyActive ? "Deactivate Department" : "Reactivate Department"
      }
      description={
        department
          ? isCurrentlyActive
            ? `Deactivating "${department.name}" hides it from active directory browse lists.${
                assignedCount > 0
                  ? ` Existing ${assignedCount} assigned specialists retain their historical specialty affiliation without breaking records.`
                  : ""
              }`
            : `Reactivate "${department.name}" so it appears across CareSync specialist discovery filters?`
          : "Update department visibility?"
      }
      confirmLabel={
        updateMutation.isPending
          ? "Updating…"
          : isCurrentlyActive
            ? "Deactivate"
            : "Reactivate"
      }
      variant={isCurrentlyActive ? "destructive" : "default"}
      pending={updateMutation.isPending}
      onConfirm={handleConfirm}
    />
  );
}
