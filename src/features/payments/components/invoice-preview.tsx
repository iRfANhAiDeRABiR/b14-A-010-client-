"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  FileSearch,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PATIENT_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { InvoiceDocument } from "@/features/payments/components/invoice-document";
import { InvoiceDownloadButton } from "@/features/payments/components/invoice-download-button";
import { InvoicePrintButton } from "@/features/payments/components/invoice-print-button";
import { useInvoiceDetails } from "@/features/payments/hooks/use-invoice-details";

export interface InvoicePreviewProps {
  paymentId: string;
}

export function InvoicePreview({ paymentId }: InvoicePreviewProps) {
  const {
    invoice,
    isPending,
    isError,
    isNotFound,
    isForbidden,
    isNotEligible,
    error,
    refetch,
  } = useInvoiceDetails(paymentId);

  const paymentDetailsHref = ROUTE_HELPERS.patientPaymentDetails(paymentId);

  if (isPending && !invoice) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading invoice preview"
        className="space-y-6"
      >
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-9 w-40 rounded-lg" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-24 rounded-lg" />
            <Skeleton className="h-9 w-36 rounded-lg" />
          </div>
        </div>
        <Skeleton className="mx-auto h-[680px] max-w-[820px] rounded-2xl" />
      </div>
    );
  }

  if (isNotEligible) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-warning-border bg-card p-8 text-center shadow-xs">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-warning-subtle text-warning">
          <AlertCircle className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Invoice Unavailable for Unpaid Transaction
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {error?.message ||
            "Official consultation receipts are only generated after verified payment completion."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="sm">
            <Link href={paymentDetailsHref}>View Transaction Details</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={PATIENT_ROUTES.PAYMENTS}>Back to Payment History</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isNotFound) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-border bg-card p-8 text-center shadow-xs">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
          <FileSearch className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Receipt Unavailable
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {error?.message ||
            "This consultation invoice could not be found or is still being generated."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              void refetch();
            }}
            className="gap-1.5"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            <span>Retry</span>
          </Button>
          <Button asChild size="sm">
            <Link href={paymentDetailsHref}>Back to Transaction</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isForbidden) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-destructive-border bg-card p-8 text-center shadow-xs">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-destructive-subtle text-destructive">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Access Restricted
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You are only authorized to inspect and print invoices belonging to your
          own verified consultation payments.
        </p>
        <Button asChild size="sm" variant="outline">
          <Link href={PATIENT_ROUTES.PAYMENTS}>Return to Payment History</Link>
        </Button>
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={paymentDetailsHref}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Transaction</span>
          </Link>
        </Button>
        <DashboardError
          title="Unable to load invoice preview"
          message="We could not retrieve this consultation invoice right now. Please try again."
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar hidden during browser Print */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link href={paymentDetailsHref}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back</span>
            </Link>
          </Button>
          <span className="font-heading text-sm font-semibold text-foreground sm:text-base">
            Invoice Preview
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link
              href={ROUTE_HELPERS.patientAppointmentDetails(
                invoice.appointmentId
              )}
            >
              <CalendarDays className="size-4" aria-hidden="true" />
              <span>Appointment</span>
            </Link>
          </Button>

          <InvoicePrintButton />

          <InvoiceDownloadButton
            paymentId={invoice.paymentId}
            invoiceNumber={invoice.invoiceNumber}
            transactionId={invoice.transactionId}
            isPaid={invoice.paymentStatus === "Paid"}
          />
        </div>
      </div>

      {/* Centered dark/light-compatible document stage framing bright printable white A4 sheet */}
      <div className="rounded-2xl bg-muted/40 p-2 sm:p-6 dark:bg-muted/20 print:bg-white print:p-0">
        <InvoiceDocument invoice={invoice} />
      </div>
    </div>
  );
}
