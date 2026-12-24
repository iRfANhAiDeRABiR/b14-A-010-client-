"use client";

import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDownloadConsultationNote } from "@/features/prescriptions/hooks/use-prescription";

export interface DocumentDownloadProps {
  appointmentId: string;
  noteId: string;
  displayName: string;
}

export function DocumentDownload({
  appointmentId,
  noteId,
  displayName,
}: DocumentDownloadProps) {
  const { mutate: downloadNote, isPending, variables } =
    useDownloadConsultationNote();

  const isActive = isPending && variables?.noteId === noteId;

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={isActive}
      aria-label={`Download consultation document ${displayName}`}
      onClick={() =>
        downloadNote({
          appointmentId,
          noteId,
          displayName,
        })
      }
      className="shrink-0 gap-1.5"
    >
      {isActive ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Download className="size-3.5" aria-hidden="true" />
      )}
      <span>{isActive ? "Downloading..." : "Download"}</span>
    </Button>
  );
}
