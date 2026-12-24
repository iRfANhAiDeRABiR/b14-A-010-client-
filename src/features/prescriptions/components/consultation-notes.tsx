"use client";

import * as React from "react";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import {
  useConsultationNotes,
  useDownloadConsultationNote,
} from "@/features/prescriptions/hooks/use-prescription";
import { formatDate } from "@/utils";

function formatFileSize(bytes: number | null | undefined): string | null {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) {
    return null;
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} KB`;
  }
  return `${(kb / 1024).toFixed(1)} MB`;
}

export interface ConsultationNotesProps {
  appointment: AppointmentRecord;
}

export function ConsultationNotes({ appointment }: ConsultationNotesProps) {
  const shouldFetch =
    Boolean(appointment.hasConsultationNotes) ||
    appointment.appointmentStatus === "Completed";

  const { notes, isPending, isError, refetch } = useConsultationNotes(
    appointment.id,
    shouldFetch
  );
  const { mutate: downloadNote, isPending: isDownloading, variables } =
    useDownloadConsultationNote();

  return (
    <DashboardSection
      title="Consultation Notes & Summaries"
      description="Download clinical visit summaries attached by your consulting physician."
    >
      {!shouldFetch ? (
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
          <FileSpreadsheet
            className="mt-0.5 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>
            Clinical notes and discharge summaries become available after your
            doctor completes the consultation.
          </p>
        </div>
      ) : isPending && notes.length === 0 ? (
        <Skeleton className="h-32 rounded-2xl" />
      ) : isError ? (
        <DashboardError
          title="Unable to load consultation notes"
          message="We couldn't fetch clinical note attachments right now."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : notes.length === 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
          <FileSpreadsheet
            className="mt-0.5 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>No additional consultation note files were attached for this visit.</p>
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {notes.map((note) => {
            const formattedSize = formatFileSize(note.fileSize);
            const isActiveDownload =
              isDownloading && variables?.noteId === note.id;

            return (
              <div
                key={note.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-foreground">
                      {note.displayName}
                    </p>
                    {note.isDemoPreview ? (
                      <Badge
                        variant="outline"
                        className="border-warning-border bg-warning-subtle text-[11px] text-warning"
                      >
                        Preview File
                      </Badge>
                    ) : null}
                  </div>

                  {note.summary ? (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {note.summary}
                    </p>
                  ) : null}

                  <p className="text-xs text-muted-foreground">
                    Issued {formatDate(note.issuedAt)}
                    {note.doctorName ? ` · ${note.doctorName}` : ""}
                    {formattedSize ? ` · ${formattedSize}` : ""}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isActiveDownload}
                  onClick={() =>
                    downloadNote({
                      appointmentId: appointment.id,
                      noteId: note.id,
                      displayName: note.displayName,
                    })
                  }
                  className="shrink-0 gap-1.5"
                >
                  {isActiveDownload ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="size-4" aria-hidden="true" />
                  )}
                  <span>
                    {isActiveDownload ? "Downloading..." : "Download Note"}
                  </span>
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </DashboardSection>
  );
}
