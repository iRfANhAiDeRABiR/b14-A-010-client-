"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader2, ShieldAlert } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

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
import { Label } from "@/components/ui/label";
import { RoleBadge } from "@/features/admin/components/shared/role-badge";
import { useChangeUserRole } from "@/features/admin/hooks/use-admin-users";
import {
  changeUserRoleSchema,
  type ChangeUserRoleFormValues,
} from "@/features/admin/schemas/admin.schema";
import type { AdminUser } from "@/features/admin/types/admin.types";

export interface ChangeUserRoleDialogProps {
  user: AdminUser | null;
  currentAdminId?: string | null;
  onClose: () => void;
}

const ROLE_OPTIONS: {
  value: ChangeUserRoleFormValues["role"];
  label: string;
  helper: string;
}[] = [
  {
    value: "patient",
    label: "Patient",
    helper: "Standard care booking, invoice download, and saved specialists.",
  },
  {
    value: "operator",
    label: "Doctor / Operator",
    helper: "Schedule management, patient queue, digital prescriptions.",
  },
  {
    value: "admin",
    label: "Administrator",
    helper: "Full user governance, doctor credential review, and department CRUD.",
  },
];

function ChangeUserRoleForm({
  user,
  currentAdminId,
  onClose,
}: {
  user: AdminUser;
  currentAdminId?: string | null;
  onClose: () => void;
}) {
  const changeRoleMutation = useChangeUserRole();
  const isSelf = Boolean(currentAdminId && user.id === currentAdminId);

  const form = useForm<ChangeUserRoleFormValues>({
    resolver: zodResolver(changeUserRoleSchema),
    defaultValues: {
      role: user.role,
    },
  });

  const selectedRole = useWatch({
    control: form.control,
    name: "role",
  });

  const isSelfDemotionAttempt =
    isSelf && user.role === "admin" && selectedRole !== "admin";
  const isUnchanged = selectedRole === user.role;
  const isGrantingAdmin = user.role !== "admin" && selectedRole === "admin";

  const onSubmit = async (values: ChangeUserRoleFormValues) => {
    if (isSelfDemotionAttempt || isUnchanged) {
      return;
    }

    await changeRoleMutation.mutateAsync({
      userId: user.id,
      payload: { role: values.role },
    });
    onClose();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-semibold text-foreground">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
          <RoleBadge role={user.role} />
        </div>
      </div>

      {isSelf ? (
        <Alert>
          <ShieldAlert className="size-4" aria-hidden="true" />
          <AlertTitle>Your Active Admin Account</AlertTitle>
          <AlertDescription>
            For platform safety, you cannot remove your own administrator role
            from this screen.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="admin-role-select">Assign Platform Role</Label>
        <select
          id="admin-role-select"
          {...form.register("role")}
          disabled={changeRoleMutation.isPending}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
        >
          {ROLE_OPTIONS.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={isSelf && user.role === "admin" && opt.value !== "admin"}
            >
              {opt.label}
            </option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">
          {ROLE_OPTIONS.find((item) => item.value === selectedRole)?.helper}
        </p>
        {form.formState.errors.role ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {form.formState.errors.role.message}
          </p>
        ) : null}
      </div>

      {isGrantingAdmin ? (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>Elevated Privilege Warning</AlertTitle>
          <AlertDescription>
            Granting Administrator access lets {user.name} modify all users,
            approve doctor licenses, and edit platform departments.
          </AlertDescription>
        </Alert>
      ) : null}

      <DialogFooter className="gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={changeRoleMutation.isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={
            changeRoleMutation.isPending || isUnchanged || isSelfDemotionAttempt
          }
        >
          {changeRoleMutation.isPending ? (
            <>
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
              Updating Role…
            </>
          ) : (
            "Confirm Role Change"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ChangeUserRoleDialog({
  user,
  currentAdminId,
  onClose,
}: ChangeUserRoleDialogProps) {
  return (
    <Dialog open={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Change User Role</DialogTitle>
          <DialogDescription>
            Update platform access permissions for this registered CareSync account.
          </DialogDescription>
        </DialogHeader>

        {user ? (
          <ChangeUserRoleForm
            key={user.id}
            user={user}
            currentAdminId={currentAdminId}
            onClose={onClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
