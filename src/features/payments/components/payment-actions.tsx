"use client";

import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  Download,
  Eye,
  FileText,
  Headphones,
  Loader2,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { PaymentListItem } from "@/features/payments/types/payment.types";
import { getPaymentTransactionActions } from "@/features/payments/utils/invoice.utils";

export interface PaymentActionsProps {
  payment: PaymentListItem;
  compact?: boolean;
  isDownloading?: boolean;
  onDownloadReceipt?: (payment: PaymentListItem) => void;
}

export function PaymentActions({
  payment,
  compact = false,
  isDownloading = false,
  onDownloadReceipt,
}: PaymentActionsProps) {
  const actions = getPaymentTransactionActions(payment);
  const detailsHref = ROUTE_HELPERS.patientPaymentDetails(payment.id);
  const invoiceHref = ROUTE_HELPERS.patientPaymentInvoice(payment.id);
  const appointmentHref = ROUTE_HELPERS.patientAppointmentDetails(
    payment.appointmentId
  );
  const statusCheckHref = ROUTE_HELPERS.paymentResult(
    "success",
    payment.paymentReference || payment.id
  );

  if (compact) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        {actions.canDownloadReceipt && onDownloadReceipt ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isDownloading}
            onClick={() => onDownloadReceipt(payment)}
            aria-label={`Download receipt for transaction ${payment.transactionId}`}
            className="h-8 gap-1 px-2.5 text-xs"
          >
            {isDownloading ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="size-3.5" aria-hidden="true" />
            )}
            <span>{isDownloading ? "Downloading..." : "Receipt"}</span>
          </Button>
        ) : actions.canCompletePayment ||
          actions.canRetryPayment ||
          actions.canResumePayment ? (
          <Button asChild size="sm" className="h-8 gap-1 px-2.5 text-xs">
            <Link href={ROUTE_HELPERS.checkoutAppointment(payment.appointmentId)}>
              <CreditCard className="size-3.5" aria-hidden="true" />
              <span>
                {actions.canRetryPayment
                  ? "Retry"
                  : actions.canResumePayment
                    ? "Resume"
                    : "Pay Now"}
              </span>
            </Link>
          </Button>
        ) : actions.canCheckPaymentStatus ? (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <Link href={statusCheckHref}>
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span>Check Status</span>
            </Link>
          </Button>
        ) : actions.canBookAnother ? (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <Link href={ROUTE_HELPERS.bookDoctor(payment.doctor.id)}>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Book Again</span>
            </Link>
          </Button>
        ) : (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-8 gap-1 px-2.5 text-xs"
          >
            <Link href={detailsHref}>
              <Eye className="size-3.5" aria-hidden="true" />
              <span>Details</span>
            </Link>
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={`More options for transaction ${payment.transactionId}`}
            >
              <MoreHorizontal className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem asChild>
              <Link href={detailsHref} className="flex items-center gap-2">
                <Eye className="size-4" aria-hidden="true" />
                <span>View Details</span>
              </Link>
            </DropdownMenuItem>

            {actions.canViewInvoice ? (
              <DropdownMenuItem asChild>
                <Link href={invoiceHref} className="flex items-center gap-2">
                  <FileText className="size-4" aria-hidden="true" />
                  <span>View Invoice</span>
                </Link>
              </DropdownMenuItem>
            ) : null}

            {actions.canViewAppointment ? (
              <DropdownMenuItem asChild>
                <Link href={appointmentHref} className="flex items-center gap-2">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  <span>View Appointment</span>
                </Link>
              </DropdownMenuItem>
            ) : null}

            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <Link
                href={ROUTE_HELPERS.contactWithSubject("payment")}
                className="flex items-center gap-2"
              >
                <Headphones className="size-4" aria-hidden="true" />
                <span>Contact Support</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {actions.canDownloadReceipt && onDownloadReceipt ? (
        <Button
          type="button"
          size="sm"
          disabled={isDownloading}
          onClick={() => onDownloadReceipt(payment)}
          aria-label={`Download receipt for transaction ${payment.transactionId}`}
          className="gap-1.5"
        >
          {isDownloading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="size-4" aria-hidden="true" />
          )}
          <span>{isDownloading ? "Downloading..." : "Download Receipt"}</span>
        </Button>
      ) : null}

      {actions.canViewInvoice ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={invoiceHref}>
            <FileText className="size-4" aria-hidden="true" />
            <span>View Invoice</span>
          </Link>
        </Button>
      ) : null}

      {actions.canCompletePayment ||
      actions.canRetryPayment ||
      actions.canResumePayment ? (
        <Button asChild size="sm" className="gap-1.5">
          <Link href={ROUTE_HELPERS.checkoutAppointment(payment.appointmentId)}>
            <CreditCard className="size-4" aria-hidden="true" />
            <span>
              {actions.canRetryPayment
                ? "Retry Payment"
                : actions.canResumePayment
                  ? "Resume Payment"
                  : "Complete Payment"}
            </span>
          </Link>
        </Button>
      ) : null}

      {actions.canCheckPaymentStatus ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={statusCheckHref}>
            <RefreshCw className="size-4" aria-hidden="true" />
            <span>Check Payment Status</span>
          </Link>
        </Button>
      ) : null}

      {actions.canBookAnother ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={ROUTE_HELPERS.bookDoctor(payment.doctor.id)}>
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Book Another</span>
          </Link>
        </Button>
      ) : null}

      <Button asChild size="sm" variant="ghost" className="gap-1.5">
        <Link href={detailsHref}>
          <Eye className="size-4" aria-hidden="true" />
          <span>View Details</span>
        </Link>
      </Button>
    </div>
  );
}
