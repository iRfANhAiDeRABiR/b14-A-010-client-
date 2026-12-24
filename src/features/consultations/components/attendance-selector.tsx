"use client";

import * as React from "react";
import { Loader2, Lock, UserCheck, UserX } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { AttendanceBadge } from "@/features/consultations/components/attendance-badge";
import { useUpdateAttendance } from "@/features/consultations/hooks/use-consultation-mutations";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";

export interface AttendanceSelectorProps {
  consultation: OperatorConsultationDetail;
  canUpdateAttendance: boolean;
  blockReason?: string;
}

export function AttendanceSelector({
  consultation,
  canUpdateAttendance,
  blockReason,
}: AttendanceSelectorProps) {
  const { mutateAsync: updateAttendance, isPending } = useUpdateAttendance(
    consultation.id
  );
  const [confirmTarget, setConfirmTarget] = React.useState<
    "Present" | "Absent" | null
  >(null);

  const handleSelectAttendance = async (next: "Present" | "Absent") => {
    if (!canUpdateAttendance || isPending || consultation.attendance === next) {
      return;
    }

    // Require explicit confirmation when marking Absent or correcting an already marked attendance
    if (next === "Absent" || consultation.attendance !== "Not Marked") {
      setConfirmTarget(next);
      return;
    }

    await updateAttendance({
      attendance: next,
      ...(consultation.version !== undefined && consultation.version !== null
        ? { version: consultation.version }
        : {}),
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h3 className="font-heading text-sm font-semibold text-foreground">
            Patient Attendance
          </h3>
          <p className="text-xs text-muted-foreground">
            Tracked independently from booking and payment status.
          </p>
        </div>

        <AttendanceBadge attendance={consultation.attendance} />
      </div>

      {canUpdateAttendance ? (
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button
            type="button"
            size="sm"
            variant={
              consultation.attendance === "Present" ? "default" : "outline"
            }
            disabled={isPending || consultation.attendance === "Present"}
            aria-label="Mark patient as present"
            onClick={() => {
              void handleSelectAttendance("Present");
            }}
            className="gap-1.5"
          >
            {isPending && confirmTarget === null ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <UserCheck className="size-3.5" aria-hidden="true" />
            )}
            <span>Present</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant={
              consultation.attendance === "Absent" ? "destructive" : "outline"
            }
            disabled={isPending || consultation.attendance === "Absent"}
            aria-label="Mark patient as absent"
            onClick={() => {
              void handleSelectAttendance("Absent");
            }}
            className="gap-1.5"
          >
            <UserX className="size-3.5" aria-hidden="true" />
            <span>Absent</span>
          </Button>
        </div>
      ) : blockReason ? (
        <div className="flex items-start gap-2 rounded-xl border border-border/80 bg-muted/35 p-3 text-xs leading-relaxed text-muted-foreground">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{blockReason}</span>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmTarget(null);
          }
        }}
        title={
          confirmTarget === "Absent"
            ? "Mark patient as absent?"
            : "Update patient attendance?"
        }
        description={
          confirmTarget === "Absent"
            ? `Confirm marking ${consultation.patient.name} as Absent. The booking record stays Confirmed unless separately processed.`
            : `Change attendance status for ${consultation.patient.name} to ${confirmTarget ?? "Present"}.`
        }
        confirmLabel={
          confirmTarget === "Absent" ? "Mark Absent" : "Confirm Present"
        }
        variant={confirmTarget === "Absent" ? "destructive" : "default"}
        pending={isPending}
        onConfirm={async () => {
          if (!confirmTarget) {
            return;
          }
          await updateAttendance({
            attendance: confirmTarget,
            ...(consultation.version !== undefined &&
            consultation.version !== null
              ? { version: consultation.version }
              : {}),
          });
          setConfirmTarget(null);
        }}
      />
    </div>
  );
}
