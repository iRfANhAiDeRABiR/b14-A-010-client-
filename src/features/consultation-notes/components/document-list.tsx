"use client";

import * as React from "react";
import { FileSpreadsheet, Trash2 } from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DocumentDownload } from "@/features/consultation-notes/components/document-download";
import {
  useDeleteConsultationDocument,
  useOperatorConsultationDocuments,
} from "@/features/consultation-notes/hooks/use-consultation-notes";
import type { ConsultationNoteDocument } from "@/features/prescriptions/types/prescription.types";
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

export interface DocumentListProps {
  appointmentId: string;
}

export function DocumentList({ appointmentId }: DocumentListProps) {
  const {
    documents,
    isPending,
    isError,
    refetch,
  } = useOperatorConsultationDocuments(appointmentId);
  const { mutateAsync: deleteDocument, isPending: isDeleting } =
    useDeleteConsultationDocument(appointmentId);

  const [pendingDelete, setPendingDelete] =
    React.useState<ConsultationNoteDocument | null>(null);

  return (
    <section
      aria-label="Uploaded consultation attachments"
      className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="space-y-0.5">
        <h3 className="font-heading text-sm font-semibold text-foreground">
          Attached Consultation Documents ({documents.length})
        </h3>
        <p className="text-xs text-muted-foreground">
          Authenticated clinical documents accessible to authorized consultation participants.
        </p>
      </div>

      {isPending && documents.length === 0 ? (
        <div className="space-y-2.5">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ) : isError ? (
        <DashboardError
          title="Unable to load consultation attachments"
          message="We couldn't fetch attached clinical documents right now."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : documents.length === 0 ? (
        <div className="flex items-start gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-4 text-xs text-muted-foreground">
          <FileSpreadsheet
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>No consultation note files have been attached yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
          {documents.map((doc) => {
            const sizeLabel = formatFileSize(doc.fileSize);
            const isDraftAttachment = doc.visibility === "doctor_draft";

            return (
              <li
                key={doc.id}
                className="flex flex-col gap-3 bg-background/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium text-foreground">
                      {doc.displayName}
                    </p>
                    <Badge
                      variant="outline"
                      className={
                        isDraftAttachment
                          ? "border-warning-border bg-warning-subtle text-[10px] text-warning"
                          : "border-success-border bg-success-subtle text-[10px] text-success"
                      }
                    >
                      {isDraftAttachment ? "Draft Only" : "Patient Visible"}
                    </Badge>
                  </div>

                  {doc.summary ? (
                    <p className="text-xs text-muted-foreground">
                      {doc.summary}
                    </p>
                  ) : null}

                  <p className="text-[11px] text-muted-foreground">
                    Uploaded {formatDate(doc.issuedAt)}
                    {doc.mimeType ? ` · ${doc.mimeType}` : ""}
                    {sizeLabel ? ` · ${sizeLabel}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <DocumentDownload
                    appointmentId={appointmentId}
                    noteId={doc.id}
                    displayName={doc.displayName}
                  />

                  {doc.canDelete ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={isDeleting}
                      aria-label={`Remove draft attachment ${doc.displayName}`}
                      onClick={() => setPendingDelete(doc)}
                      className="h-8 gap-1 px-2 text-xs text-destructive hover:bg-destructive-subtle/40 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null);
          }
        }}
        title="Remove draft consultation document?"
        description={`Confirm removing ${pendingDelete?.displayName ?? "this draft file"} from the consultation record.`}
        confirmLabel="Remove File"
        variant="destructive"
        pending={isDeleting}
        onConfirm={async () => {
          if (!pendingDelete) {
            return;
          }
          await deleteDocument({ noteId: pendingDelete.id });
          setPendingDelete(null);
        }}
      />
    </section>
  );
}
