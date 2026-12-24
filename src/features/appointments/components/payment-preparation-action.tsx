"use client";

import { CreditCard, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PaymentPreparationContext } from "@/features/appointments/types/appointment.types";
import { formatCurrency } from "@/utils";

export interface PaymentPreparationActionProps {
  payment: PaymentPreparationContext;
  disabled?: boolean;
}

/**
 * Reusable payment initiation boundary prepared for Client Step 11 (SSLCommerz).
 * Exposes authoritative reservation details (`appointmentId`, `appointmentReference`,
 * `consultationFee`, `reservationExpiresAt`) while honestly communicating that live
 * payment gateway checkout activates in Step 11. Never fakes payment confirmation.
 */
export function PaymentPreparationAction({
  payment,
  disabled = false,
}: PaymentPreparationActionProps) {
  const isPayable =
    !disabled &&
    !payment.isExpired &&
    payment.appointmentStatus === "Pending" &&
    payment.paymentStatus === "Unpaid";

  return (
    <div
      data-appointment-id={payment.appointmentId}
      data-appointment-reference={payment.appointmentReference}
      className="space-y-3 rounded-xl border border-border bg-muted/25 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CreditCard className="size-4 text-primary" aria-hidden="true" />
          <span>Payment Checkout</span>
        </div>
        <span className="font-heading text-base font-bold text-foreground">
          {formatCurrency(payment.consultationFee)}
        </span>
      </div>

      <Button
        type="button"
        size="lg"
        disabled
        aria-describedby="payment-step11-notice"
        className="h-11 w-full gap-2"
      >
        <CreditCard className="size-4" aria-hidden="true" />
        <span>
          {isPayable
            ? "Proceed to Payment (SSLCommerz — Step 11)"
            : "Payment Unavailable"}
        </span>
      </Button>

      <p
        id="payment-step11-notice"
        className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
      >
        <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          {isPayable
            ? "Online payment checkout via SSLCommerz (POST /api/payments/initiate) is scheduled for the next milestone and is temporarily unavailable. Your appointment remains Pending and Unpaid until payment is verified."
            : "Payment cannot be initiated for an expired, cancelled, or already paid reservation."}
        </span>
      </p>
    </div>
  );
}
