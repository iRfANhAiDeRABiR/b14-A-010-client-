/**
 * Browser download and PDF response integrity utilities for protected healthcare documents.
 */

export const SAFE_DOCUMENT_FALLBACK = "document.pdf";

export function sanitizeDownloadFilename(
  rawFilename: string | null | undefined,
  fallbackFilename = SAFE_DOCUMENT_FALLBACK
): string {
  const candidate = rawFilename?.trim() || fallbackFilename;
  const cleaned = candidate
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^\.+/, "")
    .trim();

  if (!cleaned) {
    return fallbackFilename;
  }

  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

/**
 * Triggers a safe browser file download from an authenticated Blob and schedules
 * temporary object URL cleanup to prevent memory leaks.
 */
export function triggerAuthenticatedBlobDownload(
  blob: Blob,
  filename: string
): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const safeName = sanitizeDownloadFilename(filename);
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = safeName;
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}
