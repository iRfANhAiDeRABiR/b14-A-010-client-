"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock3, Loader2, RotateCcw } from "lucide-react";
import { useForm } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { TicketStatusBadge } from "@/features/admin/components/tickets/ticket-status-badge";
import { useUpdateTicketStatus } from "@/features/admin/hooks/use-admin-tickets";
import {
  updateTicketStatusSchema,
  type UpdateTicketStatusFormValues,
} from "@/features/admin/schemas/admin-operations.schema";
import type {
  AdminSupportTicket,
  AdminTicketCanonicalStatus,
} from "@/features/admin/types/admin-operations.types";
import { isApiClientError } from "@/lib/api";

export interface TicketStatusTransitionTarget {
  ticket: AdminSupportTicket;
  nextStatus: AdminTicketCanonicalStatus;
}

export interface UpdateTicketStatusDialogProps {
  target: TicketStatusTransitionTarget | null;
  onClose: () => void;
}

const ACTION_COPY: Record<
  AdminTicketCanonicalStatus,
  {
    title: string;
    description: string;
    confirmLabel: string;
  }
> = {
  "in-progress": {
    title: "Start Reviewing Support Ticket",
    description:
      "Start reviewing this support request and mark its status as In Progress?",
    confirmLabel: "Mark In Progress",
  },
  resolved: {
    title: "Resolve Support Ticket",
    description:
      "Mark this support ticket as resolved? Unresolved support counters will update automatically.",
    confirmLabel: "Mark Resolved",
  },
  open: {
    title: "Reopen Support Ticket",
    description:
      "Reopen this support ticket so it returns to the active unresolved support queue?",
    confirmLabel: "Reopen Ticket",
  },
};

function UpdateTicketStatusForm({
  target,
  onClose,
}: {
  target: TicketStatusTransitionTarget;
  onClose: () => void;
}) {
  const statusMutation = useUpdateTicketStatus();
  const copy = ACTION_COPY[target.nextStatus];
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const form = useForm<UpdateTicketStatusFormValues>({
    resolver: zodResolver(updateTicketStatusSchema),
    defaultValues: {
      status: target.nextStatus,
      note: "",
    },
  });

  const onSubmit = async (values: UpdateTicketStatusFormValues) => {
    setSubmitError(null);
    try {
      await statusMutation.mutateAsync({
        ticketId: target.ticket.id,
        payload: {
          status: target.nextStatus,
          ...(target.nextStatus === "resolved" && values.note?.trim()
            ? { note: values.note.trim() }
            : {}),
        },
      });
      onClose();
    } catch (error) {
      setSubmitError(
        isApiClientError(error)
          ? error.message
          : "Unable to update support ticket status right now. Please try again."
      );
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {submitError ? (
        <Alert variant="destructive">
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      ) : null}
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-primary">
            {target.ticket.ticketId}
          </span>
          <TicketStatusBadge status={target.ticket.status} />
        </div>
        <p className="mt-1 font-semibold text-foreground">
          {target.ticket.subject}
        </p>
        <p className="text-xs text-muted-foreground">
          Requester: {target.ticket.name} ({target.ticket.email})
        </p>
      </div>

      {target.nextStatus === "resolved" ? (
        <div className="space-y-2">
          <Label htmlFor="ticket-resolution-note">
            Resolution Note (Optional)
          </Label>
          <Textarea
            id="ticket-resolution-note"
            rows={3}
            placeholder="Summarize the administrative follow-up or verification completed..."
            {...form.register("note")}
            disabled={statusMutation.isPending}
          />
          {form.formState.errors.note ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {form.formState.errors.note.message}
            </p>
          ) : null}
        </div>
      ) : null}

      <DialogFooter className="gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={statusMutation.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={statusMutation.isPending}>
          {statusMutation.isPending ? (
            <>
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
              Updating…
            </>
          ) : target.nextStatus === "in-progress" ? (
            <>
              <Clock3 className="mr-1.5 size-4" aria-hidden="true" />
              {copy.confirmLabel}
            </>
          ) : target.nextStatus === "resolved" ? (
            <>
              <CheckCircle2 className="mr-1.5 size-4" aria-hidden="true" />
              {copy.confirmLabel}
            </>
          ) : (
            <>
              <RotateCcw className="mr-1.5 size-4" aria-hidden="true" />
              {copy.confirmLabel}
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function UpdateTicketStatusDialog({
  target,
  onClose,
}: UpdateTicketStatusDialogProps) {
  const copy = target ? ACTION_COPY[target.nextStatus] : null;

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{copy?.title || "Update Support Ticket"}</DialogTitle>
          <DialogDescription>
            {copy?.description || "Confirm the support ticket status update."}
          </DialogDescription>
        </DialogHeader>

        {target ? (
          <UpdateTicketStatusForm
            key={`${target.ticket.id}-${target.nextStatus}`}
            target={target}
            onClose={onClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
