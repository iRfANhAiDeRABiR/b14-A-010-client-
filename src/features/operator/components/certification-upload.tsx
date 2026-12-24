"use client";

import * as React from "react";
import {
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Loader2,
  Lock,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUploadVerificationDocument } from "@/features/operator/hooks/use-operator-profile";
import {
  DOCUMENT_CATEGORY_OPTIONS,
  DOCUMENT_UPLOAD_CONSTRAINTS,
  validateVerificationDocumentFile,
} from "@/features/operator/schemas/operator.schema";
import type {
  UploadedVerificationDocument,
  VerificationDocumentCategory,
} from "@/features/operator/types/operator.types";
import { cn } from "@/lib/utils";

export interface CertificationUploadProps {
  documents: UploadedVerificationDocument[];
  onChange: (nextDocuments: UploadedVerificationDocument[]) => void;
  error?: string;
  disabled?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  return `${(kb / 1024).toFixed(2)} MB`;
}

function getCategoryLabel(category: VerificationDocumentCategory): string {
  return (
    DOCUMENT_CATEGORY_OPTIONS.find((item) => item.value === category)?.label ??
    "Verification Document"
  );
}

export function CertificationUpload({
  documents,
  onChange,
  error,
  disabled = false,
}: CertificationUploadProps) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [selectedCategory, setSelectedCategory] =
    React.useState<VerificationDocumentCategory>("medical_license");
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [pendingFileName, setPendingFileName] = React.useState<string | null>(
    null
  );
  const [isDragOver, setIsDragOver] = React.useState(false);

  const {
    mutateAsync: uploadDocument,
    isPending: isUploading,
    progress,
    cancelUpload,
  } = useUploadVerificationDocument();

  const processFile = async (file: File | null | undefined) => {
    setValidationError(null);

    const check = validateVerificationDocumentFile(file);
    if (!check.valid || !file) {
      setValidationError(check.error ?? "Invalid verification document.");
      return;
    }

    setPendingFileName(file.name);
    try {
      const uploaded = await uploadDocument({
        file,
        category: selectedCategory,
      });

      const nextDocs = [
        ...documents.filter((doc) => doc.id !== uploaded.id),
        uploaded,
      ];
      onChange(nextDocs);
    } catch {
      // Error feedback is surfaced via toast in useUploadVerificationDocument
    } finally {
      setPendingFileName(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    if (disabled || isUploading) {
      return;
    }
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleRemove = (docId: string) => {
    onChange(documents.filter((doc) => doc.id !== docId));
  };

  const activeError = validationError ?? error ?? null;

  return (
    <div className="space-y-5">
      {/* Privacy & Security Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-primary/25 bg-accent/55 px-4 py-3.5 text-xs leading-relaxed text-foreground">
        <Lock
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">
            Protected Credential Storage
          </p>
          <p className="text-muted-foreground">
            Medical licenses and certificates are uploaded directly to
            CareSync&apos;s protected backend storage for administrator
            verification only. They are never published publicly or sent to
            public image hosts.
          </p>
        </div>
      </div>

      {/* Category Selection + Dropzone */}
      <div className="space-y-3">
        <div className="space-y-1.5 sm:max-w-sm">
          <Label htmlFor="verification-document-category">Document Type</Label>
          <Select
            value={selectedCategory}
            onValueChange={(value) =>
              setSelectedCategory(value as VerificationDocumentCategory)
            }
            disabled={disabled || isUploading}
          >
            <SelectTrigger id="verification-document-category" className="w-full">
              <SelectValue placeholder="Choose document category" />
            </SelectTrigger>
            <SelectContent position="popper">
              {DOCUMENT_CATEGORY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          aria-label="Upload medical verification document"
          accept={DOCUMENT_UPLOAD_CONSTRAINTS.ALLOWED_MIME_TYPES.join(",")}
          disabled={disabled || isUploading}
          onChange={handleFileChange}
          className="sr-only"
        />

        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled && !isUploading) {
              setIsDragOver(true);
            }
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-5 py-7 text-center transition-colors",
            isDragOver
              ? "border-primary bg-accent/60"
              : "border-border bg-muted/20 hover:border-primary/45",
            (disabled || isUploading) && "opacity-75"
          )}
        >
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
            <UploadCloud className="size-5" aria-hidden="true" />
          </span>

          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              Drop your PDF, JPEG, or PNG certificate here
            </p>
            <p className="text-xs text-muted-foreground">
              Maximum file size: {DOCUMENT_UPLOAD_CONSTRAINTS.MAX_SIZE_MB} MB
              per document
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="gap-1.5"
          >
            {isUploading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <UploadCloud className="size-4" aria-hidden="true" />
                <span>Select Verification File</span>
              </>
            )}
          </Button>
        </div>

        {/* Upload Progress Bar */}
        {isUploading ? (
          <div
            role="status"
            aria-live="polite"
            className="space-y-2 rounded-xl border border-border bg-card p-3.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-medium text-foreground">
                Uploading {pendingFileName ?? "document"}...
              </span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-primary">
                  {progress ?? 0}%
                </span>
                <button
                  type="button"
                  onClick={cancelUpload}
                  aria-label="Cancel document upload"
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-150"
                style={{ width: `${Math.max(progress ?? 8, 8)}%` }}
              />
            </div>
          </div>
        ) : null}

        {activeError ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive-border bg-destructive-subtle px-3.5 py-2 text-xs font-medium text-destructive"
          >
            {activeError}
          </p>
        ) : null}
      </div>

      {/* Uploaded Documents List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Uploaded Verification Documents ({documents.length})
          </h4>
        </div>

        {documents.length === 0 ? (
          <p className="rounded-xl border border-border/80 bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
            No verification documents uploaded yet. Upload your BMDC medical
            license or official medical certificate to continue.
          </p>
        ) : (
          <ul className="space-y-2">
            {documents.map((doc) => {
              const isPdf = doc.mimeType === "application/pdf";
              return (
                <li
                  key={doc.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                      {isPdf ? (
                        <FileText className="size-4" aria-hidden="true" />
                      ) : (
                        <ImageIcon className="size-4" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">
                          {doc.fileName}
                        </p>
                        <Badge
                          variant="outline"
                          className="gap-1 text-[11px] font-medium"
                        >
                          <FileCheck2
                            className="size-3 text-primary"
                            aria-hidden="true"
                          />
                          {getCategoryLabel(doc.category)}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatBytes(doc.fileSize)}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={disabled || isUploading}
                    onClick={() => handleRemove(doc.id)}
                    aria-label={`Remove ${doc.fileName}`}
                    className="shrink-0 text-muted-foreground hover:bg-destructive-subtle hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
