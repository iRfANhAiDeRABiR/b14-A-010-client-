"use client";

import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDownloadReceipt } from "@/features/payments/hooks/use-download-receipt";

export interface InvoiceDownloadButtonProps {
  paymentId: string;
  invoiceNumber?: string | null;
  transactionId?: string | null;
  isPaid?: boolean;
  disabled?: boolean;
  className?: string;
}

export function InvoiceDownloadButton({
  paymentId,
  invoiceNumber,
  transactionId,
  isPaid = true,
  disabled = false,
  className,
}: InvoiceDownloadButtonProps) {
  const { mutate: downloadReceipt, activePaymentId } = useDownloadReceipt();
  const isDownloading = activePaymentId === paymentId;

  return (
    <Button
      type="button"
      size="sm"
      disabled={disabled || isDownloading}
      onClick={() =>
        downloadReceipt({
          paymentId,
          invoiceNumber,
          transactionId,
          isPaid,
        })
      }
      aria-label={`Download PDF receipt for invoice ${invoiceNumber || transactionId || paymentId}`}
      className={className ? `gap-1.5 ${className}` : "gap-1.5"}
    >
      {isDownloading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Download className="size-4" aria-hidden="true" />
      )}
      <span>{isDownloading ? "Downloading PDF..." : "Download PDF"}</span>
    </Button>
  );
}
