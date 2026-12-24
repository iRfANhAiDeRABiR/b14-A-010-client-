"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardEdit,
  Eye,
  MoreHorizontal,
  PlayCircle,
  UserCheck,
  UserX,
} from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTE_HELPERS } from "@/constants/routes";
import {
  useUpdateAttendance,
  useUpdateConsultationProgress,
} from "@/features/consultations/hooks/use-consultation-mutations";
import type { OperatorAppointmentQueueItem } from "@/features/consultations/types/consultation.types";

export interface QueueActionsProps {
  item: OperatorAppointmentQueueItem;
  canOperate: boolean;
  compact?: boolean;
}

export function QueueActions({
  item,
  canOperate,
  compact = false,
}: QueueActionsProps) {
  const { mutateAsync: updateAttendance, isPending: isAttendancePending } =
    useUpdateAttendance(item.id);
  const { mutateAsync: updateProgress, isPending: isProgressPending } =
    useUpdateConsultationProgress(item.id);

  const [confirmAbsentOpen, setConfirmAbsentOpen] = React.useState(false);
  const [confirmStartOpen, setConfirmStartOpen] = React.useState(false);

  const isConfirmed = item.appointmentStatus === "Confirmed";
  const isCancelled = item.appointmentStatus === "Cancelled";
  const isCompleted =
    item.appointmentStatus === "Completed" ||
    item.consultationProgress === "Completed";
  const isInProgress = item.consultationProgress === "In-Progress";
  const isPendingProgress = item.consultationProgress === "Pending";

  const canMarkAttendance =
    canOperate &&
    isConfirmed &&
    !isCompleted &&
    !isCancelled &&
    item.canMarkAttendance !== false;

  const canQuickStart =
    canOperate &&
    isConfirmed &&
    item.paymentStatus === "Paid" &&
    isPendingProgress &&
    item.attendance !== "Absent" &&
    item.canStartConsultation !== false;

  const consultationHref = ROUTE_HELPERS.operatorConsultation(item.id);
  const prescriptionHref = ROUTE_HELPERS.operatorPrescription(item.id);

  return (
    <div className="flex items-center justify-end gap-1.5">
      {isInProgress ? (
        <Button asChild size="sm" className="h-8 gap-1.5 px-3 text-xs">
          <Link href={consultationHref}>
            <PlayCircle className="size-3.5" aria-hidden="true" />
            <span>Continue Consultation</span>
          </Link>
        </Button>
      ) : canQuickStart && item.attendance === "Present" ? (
        <Button
          type="button"
          size="sm"
          disabled={isProgressPending}
          onClick={() => setConfirmStartOpen(true)}
          className="h-8 gap-1.5 px-3 text-xs"
        >
          <PlayCircle className="size-3.5" aria-hidden="true" />
          <span>Start Consultation</span>
        </Button>
      ) : isCompleted || isCancelled ? (
        <Button
          asChild
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 px-3 text-xs"
        >
          <Link href={consultationHref}>
            <Eye className="size-3.5" aria-hidden="true" />
            <span>View Consultation</span>
          </Link>
        </Button>
      ) : (
        <Button
          asChild
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 px-3 text-xs"
        >
          <Link href={consultationHref}>
            <Eye className="size-3.5" aria-hidden="true" />
            <span>View Patient</span>
          </Link>
        </Button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`More actions for ${item.patient.name}`}
            className={compact ? "size-8" : "size-8"}
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem asChild>
            <Link href={consultationHref} className="cursor-pointer gap-2">
              <Eye className="size-4 text-primary" aria-hidden="true" />
              <span>Open Workspace</span>
            </Link>
          </DropdownMenuItem>

          {canMarkAttendance && item.attendance !== "Present" ? (
            <DropdownMenuItem
              disabled={isAttendancePending}
              onSelect={() => {
                void updateAttendance({ attendance: "Present" });
              }}
              className="cursor-pointer gap-2"
            >
              <UserCheck className="size-4 text-success" aria-hidden="true" />
              <span>Mark as Present</span>
            </DropdownMenuItem>
          ) : null}

          {canMarkAttendance && item.attendance !== "Absent" ? (
            <DropdownMenuItem
              disabled={isAttendancePending}
              onSelect={() => setConfirmAbsentOpen(true)}
              className="cursor-pointer gap-2 text-destructive focus:text-destructive"
            >
              <UserX className="size-4" aria-hidden="true" />
              <span>Mark as Absent</span>
            </DropdownMenuItem>
          ) : null}

          {canQuickStart ? (
            <DropdownMenuItem
              disabled={isProgressPending}
              onSelect={() => setConfirmStartOpen(true)}
              className="cursor-pointer gap-2"
            >
              <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
              <span>Start Consultation</span>
            </DropdownMenuItem>
          ) : null}

          {!isCancelled && item.paymentStatus === "Paid" ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={prescriptionHref} className="cursor-pointer gap-2">
                  <ClipboardEdit
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>
                    {item.hasPrescription
                      ? "View Prescription"
                      : "Digital Prescription"}
                  </span>
                </Link>
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={confirmAbsentOpen}
        onOpenChange={setConfirmAbsentOpen}
        title="Mark patient as absent?"
        description={`Confirm that ${item.patient.name} (${item.appointmentReference}) was absent for this scheduled consultation. This keeps the booking record separate without cancelling or issuing an automatic refund.`}
        confirmLabel="Mark as Absent"
        variant="destructive"
        pending={isAttendancePending}
        onConfirm={async () => {
          await updateAttendance({ attendance: "Absent" });
          setConfirmAbsentOpen(false);
        }}
      />

      <ConfirmDialog
        open={confirmStartOpen}
        onOpenChange={setConfirmStartOpen}
        title="Start this consultation?"
        description={`Begin active consultation with ${item.patient.name} (${item.appointmentReference}) and update consultation progress to In-Progress.`}
        confirmLabel="Start Consultation"
        pending={isProgressPending}
        onConfirm={async () => {
          await updateProgress({ consultationProgress: "In-Progress" });
          setConfirmStartOpen(false);
        }}
      />
    </div>
  );
}
