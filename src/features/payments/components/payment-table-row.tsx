"use client";

import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ROUTE_HELPERS } from "@/constants/routes";
import { formatDhakaShortDate } from "@/features/appointments/utils/availability.utils";
import { PaymentActions } from "@/features/payments/components/payment-actions";
import { PaymentStatusBadge } from "@/features/payments/components/payment-status-badge";
import { CopyReferenceButton } from "@/features/payments/components/transaction-reference";
import type { PaymentListItem } from "@/features/payments/types/payment.types";
import {
  formatBdtAmount,
  getPaymentDisplayTimestamp,
  truncateTransactionRef,
} from "@/features/payments/utils/payment-format.utils";
import { formatDate, getInitials } from "@/utils";

export interface PaymentTableRowProps {
  payment: PaymentListItem;
  isDownloading: boolean;
  onDownloadReceipt: (payment: PaymentListItem) => void;
}

export function PaymentTableRow({
  payment,
  isDownloading,
  onDownloadReceipt,
}: PaymentTableRowProps) {
  const detailsHref = ROUTE_HELPERS.patientPaymentDetails(payment.id);
  const appointmentHref = ROUTE_HELPERS.patientAppointmentDetails(
    payment.appointmentId
  );
  const displayTime = getPaymentDisplayTimestamp(payment);
  const formattedDate = displayTime.dhakaDate
    ? formatDhakaShortDate(displayTime.dhakaDate)
    : formatDate(displayTime.isoString);

  return (
    <tr className="transition-colors hover:bg-muted/20">
      {/* Transaction ID + Copy */}
      <td className="px-4 py-4 align-top whitespace-nowrap">
        <div className="space-y-1">
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={detailsHref}
                  className="font-mono text-xs font-semibold text-foreground hover:text-primary hover:underline"
                >
                  {truncateTransactionRef(payment.transactionId)}
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-mono text-xs">{payment.transactionId}</p>
              </TooltipContent>
            </Tooltip>

            <CopyReferenceButton
              label="Transaction ID"
              value={payment.transactionId}
              copiedToastMessage="Transaction ID copied."
            />
          </div>

          {payment.invoiceNumber ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              {payment.invoiceNumber}
            </p>
          ) : null}
        </div>
      </td>

      {/* Appointment Reference + Copy */}
      <td className="px-4 py-4 align-top whitespace-nowrap">
        <div className="flex items-center gap-1">
          <Link
            href={appointmentHref}
            className="font-mono text-xs font-medium text-muted-foreground hover:text-primary hover:underline"
          >
            {payment.appointmentReference}
          </Link>
          <CopyReferenceButton
            label="Appointment reference"
            value={payment.appointmentReference}
            copiedToastMessage="Appointment reference copied."
          />
        </div>
      </td>

      {/* Doctor & Department */}
      <td className="px-4 py-4 align-top">
        <div className="flex items-center gap-2.5">
          <Avatar className="size-8 shrink-0 border border-border">
            {payment.doctor.profileImage ? (
              <AvatarImage
                src={payment.doctor.profileImage}
                alt={payment.doctor.name}
              />
            ) : null}
            <AvatarFallback className="bg-accent text-[11px] font-semibold text-accent-foreground">
              {getInitials(payment.doctor.name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">
              {payment.doctor.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {payment.doctor.department}
            </p>
          </div>
        </div>
      </td>

      {/* Accurate Payment / Attempt Timestamp */}
      <td className="px-4 py-4 align-top whitespace-nowrap">
        <div className="space-y-0.5 text-xs">
          <p className="font-medium text-foreground">{formattedDate}</p>
          <p className="text-[11px] text-muted-foreground">
            {displayTime.label}
          </p>
        </div>
      </td>

      {/* Amount (BDT tabular-nums) */}
      <td className="px-4 py-4 align-top whitespace-nowrap">
        <span className="font-semibold text-foreground tabular-nums">
          {formatBdtAmount(payment.amount, payment.currency)}
        </span>
      </td>

      {/* Status + Gateway Outcome */}
      <td className="px-4 py-4 align-top">
        <PaymentStatusBadge
          paymentStatus={payment.paymentStatus}
          gatewayStatus={payment.gatewayStatus}
        />
      </td>

      {/* Actions */}
      <td className="px-4 py-4 text-right align-top">
        <PaymentActions
          payment={payment}
          compact
          isDownloading={isDownloading}
          onDownloadReceipt={onDownloadReceipt}
        />
      </td>
    </tr>
  );
}
