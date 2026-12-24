"use client";

import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createSyntheticInvoicePdfBlob,
  getDemoInvoiceByPaymentId,
} from "@/features/payments/fixtures/demo-payments";
import { paymentService } from "@/features/payments/services/payment.service";
import { buildSafeInvoiceFilename } from "@/features/payments/utils/invoice.utils";
import { isApiClientError } from "@/lib/api";
import { triggerAuthenticatedBlobDownload } from "@/lib/download.utils";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface DownloadReceiptVariables {
  paymentId: string;
  invoiceNumber?: string | null;
  transactionId?: string | null;
  isPaid?: boolean;
}

export function useDownloadReceipt() {
  const inFlightIdsRef = React.useRef<Set<string>>(new Set());
  const [activePaymentId, setActivePaymentId] = React.useState<string | null>(
    null
  );

  const mutation = useMutation<void, unknown, DownloadReceiptVariables>({
    retry: false,
    mutationFn: async ({ paymentId, invoiceNumber, transactionId, isPaid }) => {
      const cleanId = paymentId.trim();
      if (!cleanId) {
        return;
      }

      if (isPaid === false) {
        throw new Error("UNPAID_RECEIPT_BLOCKED");
      }

      if (inFlightIdsRef.current.has(cleanId)) {
        return Promise.reject(new Error("DUPLICATE_DOWNLOAD_BLOCKED"));
      }

      inFlightIdsRef.current.add(cleanId);
      setActivePaymentId(cleanId);

      try {
        const targetFilename = buildSafeInvoiceFilename(
          invoiceNumber,
          transactionId || cleanId
        );

        if (isDevelopmentDemoModeEnabled()) {
          const demoInvoice = getDemoInvoiceByPaymentId(cleanId);
          const blob = createSyntheticInvoicePdfBlob(demoInvoice);
          triggerAuthenticatedBlobDownload(blob, targetFilename);
          return;
        }

        const result = await paymentService.downloadPaymentReceipt(
          cleanId,
          targetFilename
        );
        triggerAuthenticatedBlobDownload(result.blob, result.filename);
      } finally {
        inFlightIdsRef.current.delete(cleanId);
        setActivePaymentId((prev) => (prev === cleanId ? null : prev));
      }
    },
    onSuccess: () => {
      toast.success("PDF consultation receipt downloaded.", {
        id: "payment-receipt-download-success",
      });
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "DUPLICATE_DOWNLOAD_BLOCKED") {
        return;
      }

      if (error instanceof Error && error.message === "UNPAID_RECEIPT_BLOCKED") {
        toast.info(
          "Receipts are available only after payment verification completes.",
          { id: "payment-receipt-unpaid" }
        );
        return;
      }

      if (isApiClientError(error)) {
        if (error.status === 404) {
          toast.info(
            "Your payment is verified. Your receipt is being prepared — please try again shortly.",
            { id: "payment-receipt-preparing" }
          );
          return;
        }
        if (error.status === 409) {
          toast.info(
            error.message ||
              "This transaction is not yet eligible for a paid PDF receipt.",
            { id: "payment-receipt-conflict" }
          );
          return;
        }
        toast.error(error.message, { id: "payment-receipt-error" });
        return;
      }

      toast.error("Unable to download the PDF receipt right now. Please retry.", {
        id: "payment-receipt-error",
      });
    },
  });

  return {
    ...mutation,
    activePaymentId,
  };
}
