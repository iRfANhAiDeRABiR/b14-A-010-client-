"use client";

import * as React from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useDeleteDepartment,
  useUpdateDepartment,
} from "@/features/admin/hooks/use-admin-departments";
import type { AdminDepartment } from "@/features/admin/types/admin.types";
import { isApiClientError } from "@/lib/api";

export interface DeleteDepartmentDialogProps {
  department: AdminDepartment | null;
  onClose: () => void;
}

function DeleteDepartmentBody({
  department,
  onClose,
}: {
  department: AdminDepartment;
  onClose: () => void;
}) {
  const deleteMutation = useDeleteDepartment();
  const deactivateMutation = useUpdateDepartment();
  const [conflictMessage, setConflictMessage] = React.useState<string | null>(
    null
  );

  const hasDoctors = (department.doctorCount ?? 0) > 0;
  const isBusy = deleteMutation.isPending || deactivateMutation.isPending;

  const handleDelete = async () => {
    setConflictMessage(null);
    try {
      await deleteMutation.mutateAsync(department.id);
      onClose();
    } catch (error) {
      if (isApiClientError(error) && error.status === 409) {
        setConflictMessage(error.message);
      }
    }
  };

  const handleDeactivateInstead = async () => {
    await deactivateMutation.mutateAsync({
      departmentId: department.id,
      payload: { isActive: false },
    });
    onClose();
  };

  return (
    <div className="space-y-4">
      {hasDoctors || conflictMessage ? (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>Doctors Assigned to This Department</AlertTitle>
          <AlertDescription>
            {conflictMessage ||
              `${department.name} currently has ${department.doctorCount} assigned specialist(s). Deleting it would orphan existing doctor profiles — deactivate it instead or reassign specialists first.`}
          </AlertDescription>
        </Alert>
      ) : (
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3.5 text-sm dark:border-rose-900/50 dark:bg-rose-950/30">
          <p className="font-semibold text-foreground">{department.name}</p>
          <p className="text-xs text-muted-foreground">
            Slug: /{department.slug} · 0 assigned specialists
          </p>
        </div>
      )}

      <DialogFooter className="flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isBusy}
        >
          Cancel
        </Button>

        {(hasDoctors || conflictMessage) && department.isActive !== false ? (
          <Button
            type="button"
            variant="secondary"
            disabled={isBusy}
            onClick={handleDeactivateInstead}
          >
            {deactivateMutation.isPending ? (
              <>
                <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
                Deactivating…
              </>
            ) : (
              "Deactivate Instead"
            )}
          </Button>
        ) : null}

        <Button
          type="button"
          variant="destructive"
          disabled={isBusy || hasDoctors}
          onClick={handleDelete}
        >
          {deleteMutation.isPending ? (
            <>
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
              Deleting…
            </>
          ) : (
            <>
              <Trash2 className="mr-1.5 size-4" aria-hidden="true" />
              Delete Permanently
            </>
          )}
        </Button>
      </DialogFooter>
    </div>
  );
}

export function DeleteDepartmentDialog({
  department,
  onClose,
}: DeleteDepartmentDialogProps) {
  return (
    <Dialog open={Boolean(department)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Delete Medical Department</DialogTitle>
          <DialogDescription>
            Permanently remove unused medical department categories from CareSync.
          </DialogDescription>
        </DialogHeader>

        {department ? (
          <DeleteDepartmentBody
            key={department.id}
            department={department}
            onClose={onClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
