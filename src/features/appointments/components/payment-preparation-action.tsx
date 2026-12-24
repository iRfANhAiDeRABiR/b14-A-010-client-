"use client";

import Link from "next/link";
import { ArrowRight, CreditCard, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { PaymentPreparationContext } from "@/features/appointments/types/appointment.types";
import { formatCurrency } from "@/utils";

export interface PaymentPreparationActionProps {
  payment: PaymentPreparationContext;
  disabled?: boolean;
}

/**
 * Connected Proceed to Payment action leading eligible unpaid reservations
 * into the SSLCommerz checkout route (`/checkout/[appointmentId]`).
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

  const formattedFee = formatCurrency(payment.consultationFee);

  return (
    <div
      data-appointment-id={payment.appointmentId}
      data-appointment-reference={payment.appointmentReference}
      className="space-y-3 rounded-xl border border-primary/25 bg-accent/40 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CreditCard className="size-4 text-primary" aria-hidden="true" />
          <span>Complete Payment</span>
        </div>
        <span className="font-heading text-base font-bold text-foreground">
          {formattedFee}
        </span>
      </div>

      {isPayable ? (
        <Button asChild size="lg" className="h-11 w-full gap-2">
          <Link href={ROUTE_HELPERS.checkoutAppointment(payment.appointmentId)}>
            <CreditCard className="size-4" aria-hidden="true" />
            <span>Proceed to Payment</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      ) : (
        <Button type="button" size="lg" disabled className="h-11 w-full gap-2">
          <CreditCard className="size-4" aria-hidden="true" />
          <span>Payment Unavailable</span>
        </Button>
      )}

      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck
          className="mt-0.5 size-3.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <span>
          {isPayable
            ? "Continue to SSLCommerz Sandbox checkout before your reservation hold expires. Your booking confirms once payment is verified."
            : "Payment cannot be initiated for an expired, cancelled, or already paid reservation."}
        </span>
      </p>
    </div>
  );
}
