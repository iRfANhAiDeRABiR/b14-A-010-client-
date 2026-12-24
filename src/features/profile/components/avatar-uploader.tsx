"use client";

import * as React from "react";
import {
  AlertCircle,
  Camera,
  Loader2,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUploadAvatar } from "@/features/profile/hooks/use-upload-avatar";
import {
  AVATAR_UPLOAD_CONSTRAINTS,
  validateAvatarFile,
} from "@/features/profile/schemas/profile.schema";
import { isApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { getInitials } from "@/utils";

export interface AvatarUploaderProps {
  currentImage: string | null;
  userName: string;
}

function formatFileSizeKb(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AvatarUploader({
  currentImage,
  userName,
}: AvatarUploaderProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [isDragging, setIsDragging] = React.useState(false);

  const {
    mutateAsync: uploadAvatar,
    isPending,
    isError,
    error,
    progress,
    stage,
    cancelUpload,
    reset: resetMutation,
  } = useUploadAvatar();

  const revokePreview = React.useCallback((url: string | null) => {
    if (url && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
      URL.revokeObjectURL(url);
    }
  }, []);

  React.useEffect(() => {
    return () => {
      revokePreview(previewUrl);
    };
  }, [previewUrl, revokePreview]);

  const clearSelection = React.useCallback(() => {
    revokePreview(previewUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
    setValidationError(null);
    resetMutation();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [previewUrl, resetMutation, revokePreview]);

  const handleSelectFile = React.useCallback(
    (file: File | null | undefined) => {
      resetMutation();
      const check = validateAvatarFile(file);
      if (!check.valid || !file) {
        setValidationError(check.error ?? "Invalid image file.");
        return;
      }

      const nextUrl =
        typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
          ? URL.createObjectURL(file)
          : null;

      // Validate that the browser can actually decode the image when previewing
      setValidationError(null);
      revokePreview(previewUrl);
      setSelectedFile(file);
      setPreviewUrl(nextUrl);
    },
    [previewUrl, resetMutation, revokePreview]
  );

  const handleConfirmUpload = async () => {
    if (!selectedFile || isPending) {
      return;
    }

    try {
      await uploadAvatar(selectedFile);
      clearSelection();
    } catch {
      // Keep selection active so the user can retry or choose another photo;
      // confirmed avatar remains untouched until backend confirms upload.
    }
  };

  const displaySrc = previewUrl ?? currentImage ?? undefined;
  const initials = getInitials(userName);
  const uploadErrorMessage =
    isError && !(isApiClientError(error) && error.isCanceled)
      ? isApiClientError(error)
        ? error.message
        : "Upload failed. Your current profile photo was preserved."
      : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-3">
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!isPending) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            if (isPending) return;
            const droppedFile = event.dataTransfer.files?.[0];
            handleSelectFile(droppedFile);
          }}
          className={cn(
            "relative rounded-full p-1 transition-all",
            isDragging && "ring-3 ring-primary/50"
          )}
        >
          <Avatar className="size-24 border-2 border-border shadow-xs sm:size-32">
            {displaySrc ? (
              <AvatarImage
                src={displaySrc}
                alt={`Profile photo of ${userName}`}
                onError={() => {
                  if (previewUrl) {
                    setValidationError(
                      "The selected file could not be decoded as a valid image."
                    );
                    revokePreview(previewUrl);
                    setPreviewUrl(null);
                    setSelectedFile(null);
                  }
                }}
                className="object-cover"
              />
            ) : null}
            <AvatarFallback className="bg-accent text-2xl font-bold text-accent-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          <button
            type="button"
            disabled={isPending}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Choose a new profile photo"
            className="absolute right-0.5 bottom-0.5 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-sm transition-transform outline-none hover:scale-105 hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Camera className="size-4" aria-hidden="true" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={AVATAR_UPLOAD_CONSTRAINTS.ALLOWED_MIME_TYPES.join(",")}
          aria-label="Upload profile image file"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              handleSelectFile(file);
            }
          }}
        />

        {!selectedFile ? (
          <div className="space-y-1 text-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-3.5" aria-hidden="true" />
              <span>Upload Photo</span>
            </Button>
            <p className="text-[11px] text-muted-foreground">
              JPEG, PNG, or WebP · Max {AVATAR_UPLOAD_CONSTRAINTS.MAX_SIZE_MB} MB
            </p>
          </div>
        ) : (
          <div className="w-full space-y-3 rounded-xl border border-primary/25 bg-accent/45 p-3 text-left">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {selectedFile.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {formatFileSizeKb(selectedFile.size)} · Ready to upload
                </p>
              </div>
              {!isPending ? (
                <button
                  type="button"
                  onClick={clearSelection}
                  aria-label="Cancel selected photo"
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {/* Real Upload Progress / Processing State */}
            {isPending ? (
              <div
                aria-live="polite"
                className="space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2
                      className="size-3.5 animate-spin text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      {stage === "processing"
                        ? "Processing image…"
                        : progress !== null
                          ? `Uploading… ${progress}%`
                          : "Uploading…"}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={cancelUpload}
                    className="text-xs font-semibold text-destructive hover:underline"
                  >
                    Cancel
                  </button>
                </div>

                <div
                  role="progressbar"
                  aria-label="Profile image upload progress"
                  aria-valuenow={progress ?? undefined}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className={cn(
                      "h-full rounded-full bg-primary transition-all duration-150",
                      progress === null && "w-1/2 animate-pulse"
                    )}
                    style={
                      progress !== null ? { width: `${progress}%` } : undefined
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    void handleConfirmUpload();
                  }}
                  className="h-8 flex-1 text-xs font-semibold"
                >
                  {isError ? (
                    <>
                      <RefreshCw className="size-3.5" aria-hidden="true" />
                      <span>Retry Upload</span>
                    </>
                  ) : (
                    <>
                      <Upload className="size-3.5" aria-hidden="true" />
                      <span>Confirm Upload</span>
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 text-xs"
                >
                  Replace
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {validationError || uploadErrorMessage ? (
        <p
          role="alert"
          className="flex items-start gap-1.5 rounded-lg border border-destructive-border bg-destructive-subtle/50 p-2.5 text-xs font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{validationError ?? uploadErrorMessage}</span>
        </p>
      ) : null}
    </div>
  );
}
