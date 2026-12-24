"use client";

import { Eye, FileCheck2, Loader2, Pencil, Save } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface PrescriptionActionsProps {
  isPreviewMode: boolean;
  isSavingDraft: boolean;
  isIssuing: boolean;
  canEdit: boolean;
  canIssue: boolean;
  onSaveDraft: () => void;
  onTogglePreview: () => void;
  onRequestIssue: () => void;
}

export function PrescriptionActions({
  isPreviewMode,
  isSavingDraft,
  isIssuing,
  canEdit,
  canIssue,
  onSaveDraft,
  onTogglePreview,
  onRequestIssue,
}: PrescriptionActionsProps) {
  const isBusy = isSavingDraft || isIssuing;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canEdit || isBusy}
          onClick={onSaveDraft}
          className="gap-1.5"
        >
          {isSavingDraft ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          <span>{isSavingDraft ? "Saving Draft..." : "Save Draft"}</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy}
          onClick={onTogglePreview}
          aria-label={
            isPreviewMode
              ? "Return to prescription editor"
              : "Review prescription before issuing"
          }
          className="gap-1.5"
        >
          {isPreviewMode ? (
            <>
              <Pencil className="size-4" aria-hidden="true" />
              <span>Edit Prescription</span>
            </>
          ) : (
            <>
              <Eye className="size-4" aria-hidden="true" />
              <span>Preview Prescription</span>
            </>
          )}
        </Button>
      </div>

      <Button
        type="button"
        size="sm"
        disabled={!canIssue || isBusy}
        onClick={onRequestIssue}
        className="gap-1.5"
      >
        {isIssuing ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <FileCheck2 className="size-4" aria-hidden="true" />
        )}
        <span>{isIssuing ? "Issuing..." : "Issue Prescription"}</span>
      </Button>
    </div>
  );
}
