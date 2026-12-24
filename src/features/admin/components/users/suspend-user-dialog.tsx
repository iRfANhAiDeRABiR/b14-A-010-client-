"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Ban, Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { SUSPENSION_REASON_OPTIONS } from "@/constants/admin";
import { useUpdateUserStatus } from "@/features/admin/hooks/use-admin-users";
import {
  suspendUserSchema,
  type SuspendUserFormValues,
} from "@/features/admin/schemas/admin.schema";
import type { AdminUser } from "@/features/admin/types/admin.types";

export interface SuspendUserDialogProps {
  user: AdminUser | null;
  currentAdminId?: string | null;
  onClose: () => void;
}

function SuspendUserForm({
  user,
  currentAdminId,
  onClose,
}: {
  user: AdminUser;
  currentAdminId?: string | null;
  onClose: () => void;
}) {
  const statusMutation = useUpdateUserStatus();
  const isSelf = Boolean(currentAdminId && user.id === currentAdminId);

  const form = useForm<SuspendUserFormValues>({
    resolver: zodResolver(suspendUserSchema),
    defaultValues: {
      presetReason: SUSPENSION_REASON_OPTIONS[0],
      explanation: "",
    },
  });

  const presetReason = useWatch({
    control: form.control,
    name: "presetReason",
  });

  const onSubmit = async (values: SuspendUserFormValues) => {
    if (isSelf) {
      return;
    }

    const extra = values.explanation?.trim() ?? "";
    const reason =
      values.presetReason === "Other"
        ? extra
        : extra
          ? `${values.presetReason}: ${extra}`
          : values.presetReason;

    await statusMutation.mutateAsync({
      userId: user.id,
      payload: {
        status: "suspended",
        reason,
      },
    });
    onClose();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3.5 text-sm dark:border-rose-900/50 dark:bg-rose-950/30">
        <p className="font-semibold text-foreground">{user.name}</p>
        <p className="text-xs text-muted-foreground">{user.email}</p>
      </div>

      {user.role === "operator" ? (
        <Alert>
          <Ban className="size-4" aria-hidden="true" />
          <AlertTitle>Specialist Directory Impact</AlertTitle>
          <AlertDescription>
            Suspending this doctor account will restrict their operator dashboard
            and prevent new patient bookings.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="suspension-reason-select">Suspension Reason</Label>
        <select
          id="suspension-reason-select"
          {...form.register("presetReason")}
          disabled={statusMutation.isPending || isSelf}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
        >
          {SUSPENSION_REASON_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {form.formState.errors.presetReason ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {form.formState.errors.presetReason.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="suspension-explanation">
          {presetReason === "Other"
            ? "Explanation (Required)"
            : "Additional Notes (Optional)"}
        </Label>
        <Textarea
          id="suspension-explanation"
          rows={3}
          placeholder="Document the policy violation or audit finding clearly..."
          {...form.register("explanation")}
          disabled={statusMutation.isPending || isSelf}
        />
        {form.formState.errors.explanation ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {form.formState.errors.explanation.message}
          </p>
        ) : null}
      </div>

      <DialogFooter className="gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={statusMutation.isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="destructive"
          disabled={statusMutation.isPending || isSelf}
        >
          {statusMutation.isPending ? (
            <>
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
              Suspending Account…
            </>
          ) : (
            "Suspend Account"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function SuspendUserDialog({
  user,
  currentAdminId,
  onClose,
}: SuspendUserDialogProps) {
  return (
    <Dialog open={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Suspend User Account</DialogTitle>
          <DialogDescription>
            Temporarily block platform access and record an administrative reason.
          </DialogDescription>
        </DialogHeader>

        {user ? (
          <SuspendUserForm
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
