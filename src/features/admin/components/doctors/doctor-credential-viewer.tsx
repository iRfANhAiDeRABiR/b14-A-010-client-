"use client";

import {
  Download,
  Eye,
  FileBadge2,
  FileImage,
  FileText,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCredentialDocumentViewer } from "@/features/admin/hooks/use-admin-doctors";
import type { UploadedVerificationDocument } from "@/features/operator/types/operator.types";
import { formatDate } from "@/utils/format";

export interface DoctorCredentialViewerProps {
  doctorId: string;
  documents: UploadedVerificationDocument[];
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) {
    return "Protected file";
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getDocumentCategoryLabel(
  category: UploadedVerificationDocument["category"]
): string {
  switch (category) {
    case "medical_license":
      return "Medical License";
    case "degree_certificate":
      return "Medical Degree";
    case "professional_certificate":
      return "Certificate";
    case "other_credential":
    default:
      return "Supporting Credential";
  }
}

export function DoctorCredentialViewer({
  doctorId,
  documents,
}: DoctorCredentialViewerProps) {
  const { preview, isLoadingId, error, loadDocument, closePreview } =
    useCredentialDocumentViewer(doctorId);

  return (
    <section
      aria-labelledby="credential-documents-heading"
      className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="credential-documents-heading"
            className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"
          >
            <FileBadge2 className="size-4 text-primary" aria-hidden="true" />
            <span>Protected Credential Documents</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Documents are fetched on-demand over authenticated endpoints and
            validated as PDF, JPEG, or PNG before preview.
          </p>
        </div>
        <Badge variant="outline" className="gap-1 text-xs">
          <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
          <span>Admin-Only Access</span>
        </Badge>
      </div>

      {error ? (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {documents.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center text-sm text-muted-foreground">
          No verification documents have been uploaded for this application yet.
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {documents.map((doc) => {
            const isLoading = isLoadingId === doc.id;
            const isImage = doc.mimeType?.startsWith("image/");
            const categoryLabel = getDocumentCategoryLabel(doc.category);

            return (
              <li
                key={doc.id}
                className="flex flex-col gap-3 rounded-xl border border-border/80 bg-muted/20 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                    {isImage ? (
                      <FileImage className="size-4" aria-hidden="true" />
                    ) : (
                      <FileText className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {categoryLabel}
                      </p>
                      <Badge variant="secondary" className="text-[11px]">
                        {doc.mimeType === "application/pdf" ? "PDF" : "Document"}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {doc.fileName} · {formatBytes(doc.fileSize)}
                      {doc.uploadedAt ? ` · Uploaded ${formatDate(doc.uploadedAt)}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={Boolean(isLoadingId)}
                    onClick={() =>
                      void loadDocument(
                        doc.id,
                        categoryLabel,
                        doc.fileName,
                        "preview"
                      )
                    }
                  >
                    {isLoading ? (
                      <Loader2
                        className="mr-1.5 size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Eye className="mr-1.5 size-3.5" aria-hidden="true" />
                    )}
                    Preview
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={Boolean(isLoadingId)}
                    onClick={() =>
                      void loadDocument(
                        doc.id,
                        categoryLabel,
                        doc.fileName,
                        "download"
                      )
                    }
                  >
                    <Download className="mr-1.5 size-3.5" aria-hidden="true" />
                    Download
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Credential Blob Preview Modal */}
      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) {
            closePreview();
          }
        }}
      >
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{preview?.title || "Credential Preview"}</DialogTitle>
            <DialogDescription>
              {preview?.filename} ({preview?.mimeType})
            </DialogDescription>
          </DialogHeader>

          {preview ? (
            <div className="max-h-[70vh] overflow-auto rounded-xl border border-border bg-muted/30 p-2">
              {preview.mimeType === "application/pdf" ? (
                <iframe
                  src={preview.objectUrl}
                  title={preview.title}
                  className="h-[62vh] w-full rounded-lg bg-white"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview.objectUrl}
                  alt={preview.title}
                  className="mx-auto max-h-[62vh] rounded-lg object-contain"
                />
              )}
            </div>
          ) : null}

          <DialogFooter className="gap-2">
            {preview ? (
              <Button asChild variant="outline">
                <a href={preview.objectUrl} download={preview.filename}>
                  <Download className="mr-1.5 size-4" aria-hidden="true" />
                  Download Copy
                </a>
              </Button>
            ) : null}
            <Button type="button" onClick={closePreview}>
              Close Preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
