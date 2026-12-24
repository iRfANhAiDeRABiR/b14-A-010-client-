"use client";

import Link from "next/link";
import { CalendarDays, ReceiptText } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { ROUTE_HELPERS } from "@/constants/routes";
import { formatDhakaShortDate } from "@/features/appointments/utils/availability.utils";
import { PaymentActions } from "@/features/payments/components/payment-actions";
import { PaymentStatusBadge } from "@/features/payments/components/payment-status-badge";
import { CopyReferenceButton } from "@/features/payments/components/transaction-reference";
import type { PaymentListItem } from "@/features/payments/types/payment.types";
import {
  formatBdtAmount,
  getPaymentDisplayTimestamp,
} from "@/features/payments/utils/payment-format.utils";
import { formatDate } from "@/utils";

export interface PaymentMobileCardProps {
  payment: PaymentListItem;
  isDownloading: boolean;
  onDownloadReceipt: (payment: PaymentListItem) => void;
}

export function PaymentMobileCard({
  payment,
  isDownloading,
  onDownloadReceipt,
}: PaymentMobileCardProps) {
  const detailsHref = ROUTE_HELPERS.patientPaymentDetails(payment.id);
  const appointmentHref = ROUTE_HELPERS.patientAppointmentDetails(
    payment.appointmentId
  );
  const displayTime = getPaymentDisplayTimestamp(payment);
  const formattedDate = displayTime.dhakaDate
    ? formatDhakaShortDate(displayTime.dhakaDate)
    : formatDate(displayTime.isoString);

  return (
    <article className="space-y-3.5 rounded-2xl border border-border bg-card p-4 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5">
            <ReceiptText
              className="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <Link
              href={detailsHref}
              className="min-w-0 truncate font-mono text-xs font-semibold text-foreground hover:text-primary hover:underline"
            >
              {payment.transactionId}
            </Link>
            <CopyReferenceButton
              label="Transaction ID"
              value={payment.transactionId}
              copiedToastMessage="Transaction ID copied."
            />
          </div>

          <p className="font-heading text-sm font-semibold text-foreground">
            {payment.doctor.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {payment.doctor.department}
          </p>
        </div>

        <PaymentStatusBadge
          paymentStatus={payment.paymentStatus}
          gatewayStatus={payment.gatewayStatus}
          className="justify-end"
        />
      </div>

      <dl className="grid grid-cols-2 gap-2.5 rounded-xl bg-muted/35 p-3 text-xs">
        <div>
          <dt className="text-muted-foreground">Appointment</dt>
          <dd className="mt-0.5 flex items-center gap-1 font-mono font-medium text-foreground">
            <Link
              href={appointmentHref}
              className="hover:text-primary hover:underline"
            >
              {payment.appointmentReference}
            </Link>
            <CopyReferenceButton
              label="Appointment reference"
              value={payment.appointmentReference}
              copiedToastMessage="Appointment reference copied."
            />
          </dd>
        </div>

        <div className="text-right">
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="mt-0.5 font-heading text-sm font-bold text-foreground tabular-nums">
            {formatBdtAmount(payment.amount, payment.currency)}
          </dd>
        </div>

        <div className="col-span-2 flex items-center justify-between gap-2 border-t border-border/60 pt-2">
          <dt className="inline-flex items-center gap-1 text-muted-foreground">
            <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
            <span>{displayTime.label}</span>
          </dt>
          <dd className="font-medium text-foreground">{formattedDate}</dd>
        </div>
      </dl>

      <Separator />

      <PaymentActions
        payment={payment}
        isDownloading={isDownloading}
        onDownloadReceipt={onDownloadReceipt}
      />
    </article>
  );
}
