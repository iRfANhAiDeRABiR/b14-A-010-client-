"use client";

import * as React from "react";
import {
  FileText,
  Image as ImageIcon,
  Loader2,
  Lock,
  RotateCcw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CONSULTATION_DOCUMENT_ACCEPT_STRING } from "@/constants/consultations";
import { useUploadConsultationDocument } from "@/features/consultation-notes/hooks/use-consultation-notes";
import { validateConsultationDocumentFile } from "@/features/consultation-notes/schemas/consultation-notes.schema";
import { cn } from "@/lib/utils";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  return `${(kb / 1024).toFixed(2)} MB`;
}

export interface DocumentUploaderProps {
  appointmentId: string;
  disabled?: boolean;
  onPendingChange?: (hasPendingFile: boolean) => void;
}

export function DocumentUploader({
  appointmentId,
  disabled = false,
  onPendingChange,
}: DocumentUploaderProps) {
  const inputId = React.useId();
  const summaryId = React.useId();
  const visibilityId = React.useId();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [summary, setSummary] = React.useState("");
  const [visibility, setVisibility] = React.useState<
    "patient_visible" | "doctor_draft"
  >("patient_visible");
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [uploadFailed, setUploadFailed] = React.useState(false);
  const [isDragOver, setIsDragOver] = React.useState(false);

  const {
    mutateAsync: uploadDocument,
    isPending: isUploading,
    progress,
    cancelUpload,
  } = useUploadConsultationDocument(appointmentId);

  React.useEffect(() => {
    onPendingChange?.(Boolean(selectedFile) || isUploading);
  }, [isUploading, onPendingChange, selectedFile]);

  const handleChooseFile = (file: File | null | undefined) => {
    setValidationError(null);
    setUploadFailed(false);

    if (!file) {
      return;
    }

    const check = validateConsultationDocumentFile(file);
    if (!check.valid) {
      setValidationError(check.error ?? "Invalid file selected.");
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    setSelectedFile(file);
  };

  const handleRemoveSelected = () => {
    setSelectedFile(null);
    setValidationError(null);
    setUploadFailed(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || disabled || isUploading) {
      return;
    }
    setUploadFailed(false);
    try {
      await uploadDocument({
        file: selectedFile,
        summary: summary.trim() || undefined,
        visibility,
      });
      setSelectedFile(null);
      setSummary("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch {
      setUploadFailed(true);
    }
  };

  const isPdf = selectedFile?.type === "application/pdf";

  return (
    <section
      aria-label="Private consultation document uploader"
      className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="space-y-1">
        <h3 className="font-heading text-sm font-semibold text-foreground">
          Attach Consultation Document
        </h3>
        <p className="text-xs text-muted-foreground">
          Upload clinical summaries or supporting visit documents (PDF, JPEG, or PNG, max 10 MB).
        </p>
      </div>

      {/* Private Storage Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-accent/45 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
        <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Files upload directly to CareSync protected clinical storage — never
          to public image hosts or unauthenticated storage.
        </span>
      </div>

      {!selectedFile ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) {
              setIsDragOver(true);
            }
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragOver(false);
            if (!disabled) {
              handleChooseFile(event.dataTransfer.files?.[0]);
            }
          }}
          className={cn(
            "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors",
            isDragOver
              ? "border-primary bg-accent/35"
              : "border-border bg-muted/20",
            disabled && "cursor-not-allowed opacity-60"
          )}
        >
          <UploadCloud className="mb-2 size-6 text-primary" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">
            Drag and drop a consultation document here
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Accepted formats: PDF, JPEG, PNG up to 10 MB
          </p>

          <Label htmlFor={inputId} className="sr-only">
            Select consultation attachment file
          </Label>
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept={CONSULTATION_DOCUMENT_ACCEPT_STRING}
            disabled={disabled || isUploading}
            onChange={(event) => handleChooseFile(event.target.files?.[0])}
            className="sr-only"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="mt-3"
          >
            Select File
          </Button>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-border bg-muted/25 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              {isPdf ? (
                <FileText
                  className="size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
              ) : (
                <ImageIcon
                  className="size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selectedFile.type || "Medical Document"} ·{" "}
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>

            {!isUploading ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleRemoveSelected}
                aria-label={`Remove selected file ${selectedFile.name}`}
                className="size-8 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={summaryId} className="text-xs font-medium">
                Document Note (Optional)
              </Label>
              <Input
                id={summaryId}
                disabled={isUploading}
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                placeholder="Brief label for this attachment..."
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={visibilityId} className="text-xs font-medium">
                Attachment Visibility
              </Label>
              <Select
                value={visibility}
                onValueChange={(val) =>
                  setVisibility(val as "patient_visible" | "doctor_draft")
                }
                disabled={isUploading}
              >
                <SelectTrigger id={visibilityId} className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="patient_visible">
                    Share with Patient
                  </SelectItem>
                  <SelectItem value="doctor_draft">
                    Keep as Draft Attachment
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isUploading ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-primary">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  <span>Uploading privately... {progress}%</span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={cancelUpload}
                  className="h-6 gap-1 px-2 text-xs"
                >
                  <X className="size-3" aria-hidden="true" />
                  <span>Cancel</span>
                </Button>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  void handleUpload();
                }}
                className="gap-1.5"
              >
                {uploadFailed ? (
                  <>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    <span>Retry Upload</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="size-3.5" aria-hidden="true" />
                    <span>Upload Document</span>
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      )}

      {validationError ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {validationError}
        </p>
      ) : null}
    </section>
  );
}
