"use client";

import Link from "next/link";
import { Download, ExternalLink, FileText, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { PaymentStatusBadge } from "@/features/payments/components/payment-status-badge";
import { TransactionReference } from "@/features/payments/components/transaction-reference";
import { useDownloadReceipt } from "@/features/payments/hooks/use-download-receipt";
import type { PaymentGatewayOutcome } from "@/features/payments/types/payment.types";
import {
  formatBdtAmount,
  sanitizePaymentMethodLabel,
} from "@/features/payments/utils/payment-format.utils";
import type { PaymentStatus } from "@/types";
import { formatDate } from "@/utils";

export interface TransactionSummaryProps {
  paymentId?: string | null;
  paymentReference?: string | null;
  transactionId?: string | null;
  invoiceNumber?: string | null;
  paymentStatus: PaymentStatus;
  gatewayStatus?: PaymentGatewayOutcome;
  amount: number;
  currency?: string;
  paymentMethod?: string | null;
  paidAt?: string | null;
  receiptAvailable?: boolean;
}

export function TransactionSummary({
  paymentId,
  paymentReference,
  transactionId,
  invoiceNumber,
  paymentStatus,
  gatewayStatus,
  amount,
  currency = "BDT",
  paymentMethod,
  paidAt,
  receiptAvailable,
}: TransactionSummaryProps) {
  const { mutate: downloadReceipt, activePaymentId } = useDownloadReceipt();
  const isPaid = paymentStatus === "Paid";
  const resolvedPaymentId = paymentId?.trim() || "";
  const isDownloading =
    resolvedPaymentId.length > 0 && activePaymentId === resolvedPaymentId;
  const canFetchReceipt =
    isPaid &&
    resolvedPaymentId.length > 0 &&
    receiptAvailable !== false &&
    gatewayStatus !== "REQUIRES_RECONCILIATION";

  return (
    <div className="space-y-4">
      <dl className="space-y-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted-foreground">Consultation Fee</dt>
          <dd className="font-semibold text-foreground tabular-nums">
            {formatBdtAmount(amount, currency)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted-foreground">Payment Status</dt>
          <dd>
            <PaymentStatusBadge
              paymentStatus={paymentStatus}
              gatewayStatus={gatewayStatus}
              showGateway={Boolean(gatewayStatus)}
            />
          </dd>
        </div>

        {isPaid && paymentMethod ? (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Payment Method</dt>
            <dd className="font-medium text-foreground">
              {sanitizePaymentMethodLabel(paymentMethod)}
            </dd>
          </div>
        ) : null}

        {paidAt ? (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Verified Paid At</dt>
            <dd className="font-medium text-foreground">
              {formatDate(paidAt)}
            </dd>
          </div>
        ) : null}
      </dl>

      {transactionId ? (
        <TransactionReference
          label="Transaction ID"
          value={transactionId}
          copiedToastMessage="Transaction ID copied."
        />
      ) : null}

      {paymentReference ? (
        <TransactionReference
          label="Payment Reference"
          value={paymentReference}
          copiedToastMessage="Payment reference copied."
        />
      ) : null}

      {resolvedPaymentId ? (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={ROUTE_HELPERS.patientPaymentDetails(resolvedPaymentId)}>
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span>View Payment Details</span>
            </Link>
          </Button>

          {canFetchReceipt ? (
            <>
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link
                  href={ROUTE_HELPERS.patientPaymentInvoice(resolvedPaymentId)}
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  <span>View Invoice</span>
                </Link>
              </Button>

              <Button
                type="button"
                size="sm"
                disabled={isDownloading}
                onClick={() =>
                  downloadReceipt({
                    paymentId: resolvedPaymentId,
                    invoiceNumber,
                    transactionId,
                    isPaid: true,
                  })
                }
                className="gap-1.5"
              >
                {isDownloading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="size-3.5" aria-hidden="true" />
                )}
                <span>
                  {isDownloading ? "Downloading..." : "Download Receipt"}
                </span>
              </Button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
