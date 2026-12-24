"use client";

import * as React from "react";
import { AlertCircle, Loader2, UserRound } from "lucide-react";

import { isSafeImagePreviewUrl } from "@/features/auth/utils/auth.utils";
import { cn } from "@/lib/utils";
import { getInitials } from "@/utils";

const DEBOUNCE_DELAY_MS = 350;

export interface ProfileImagePreviewProps {
  url: string;
  name?: string;
  className?: string;
}

type PreviewStatus = "idle" | "loading" | "loaded" | "error";

export function ProfileImagePreview({
  url,
  name,
  className,
}: ProfileImagePreviewProps) {
  const [debouncedUrl, setDebouncedUrl] = React.useState("");
  const [imageState, setImageState] = React.useState<{
    src: string;
    status: Exclude<PreviewStatus, "idle">;
  } | null>(null);

  React.useEffect(() => {
    const trimmed = url.trim();
    if (!trimmed || !isSafeImagePreviewUrl(trimmed)) {
      const clearTimer = window.setTimeout(() => {
        setDebouncedUrl("");
      }, 0);
      return () => window.clearTimeout(clearTimer);
    }

    const timer = window.setTimeout(() => {
      setDebouncedUrl(trimmed);
    }, DEBOUNCE_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [url]);

  const status: PreviewStatus = !debouncedUrl
    ? "idle"
    : imageState?.src === debouncedUrl
      ? imageState.status
      : "loading";

  const initials = name && name.trim().length > 0 ? getInitials(name) : null;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border border-border/80 bg-muted/35 p-3",
        className
      )}
    >
      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card">
        {debouncedUrl && status !== "error" ? (
          // Intentional native <img> for safe client-only preview of user-entered external URLs
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={debouncedUrl}
            alt="Profile preview"
            referrerPolicy="no-referrer"
            onLoad={() =>
              setImageState({ src: debouncedUrl, status: "loaded" })
            }
            onError={() =>
              setImageState({ src: debouncedUrl, status: "error" })
            }
            className={cn(
              "size-full object-cover transition-opacity duration-200",
              status === "loaded" ? "opacity-100" : "opacity-0"
            )}
          />
        ) : null}

        {status === "loading" ? (
          <span
            aria-label="Loading profile image preview"
            className="absolute inset-0 flex items-center justify-center bg-card/85"
          >
            <Loader2
              className="size-4 animate-spin text-primary"
              aria-hidden="true"
            />
          </span>
        ) : null}

        {status === "idle" || status === "error" ? (
          initials ? (
            <span className="text-xs font-semibold text-primary">
              {initials}
            </span>
          ) : (
            <UserRound
              className="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          )
        ) : null}
      </div>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-xs font-medium text-foreground">
          Profile photo preview
        </p>
        {status === "loaded" ? (
          <p className="text-xs text-success">Image loaded successfully.</p>
        ) : status === "loading" ? (
          <p className="text-xs text-muted-foreground">Loading preview...</p>
        ) : status === "error" ? (
          <p className="flex items-center gap-1 text-xs text-warning">
            <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Could not load image. Check that the URL is publicly accessible.</span>
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Enter an HTTPS image URL to preview your profile avatar.
          </p>
        )}
      </div>
    </div>
  );
}
