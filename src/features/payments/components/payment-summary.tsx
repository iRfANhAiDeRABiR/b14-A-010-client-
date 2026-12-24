"use client";

import { Separator } from "@/components/ui/separator";
import { ReservationCountdown } from "@/features/appointments/components/reservation-countdown";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import {
  PaymentButton,
  type PaymentButtonVisualState,
} from "@/features/payments/components/payment-button";
import { PaymentSecurityInfo } from "@/features/payments/components/payment-security-info";
import { formatCurrency } from "@/utils";

export interface PaymentSummaryProps {
  appointment: AppointmentRecord;
  buttonState: PaymentButtonVisualState;
  canPay: boolean;
  countdownActive: boolean;
  onTimerExpire: () => void;
  onInitiatePayment: () => void;
}

export function PaymentSummary({
  appointment,
  buttonState,
  canPay,
  countdownActive,
  onTimerExpire,
  onInitiatePayment,
}: PaymentSummaryProps) {
  const formattedFee = formatCurrency(appointment.consultationFee);

  return (
    <aside
      aria-label="Payment summary"
      className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:sticky lg:top-24"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
          Payment Summary
        </h2>
        <span className="text-xs font-medium text-muted-foreground">
          {appointment.currency || "BDT"}
        </span>
      </div>

      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Consultation Fee</dt>
          <dd className="font-medium text-foreground">{formattedFee}</dd>
        </div>

        <Separator />

        <div className="flex items-baseline justify-between gap-3 pt-1">
          <dt className="font-heading text-sm font-semibold text-foreground">
            Total Amount
          </dt>
          <dd
            aria-label={`Total amount ${formattedFee}`}
            className="font-heading text-xl font-bold tracking-tight text-foreground"
          >
            {formattedFee}
          </dd>
        </div>
      </dl>

      <ReservationCountdown
        reservationExpiresAt={appointment.reservationExpiresAt}
        serverTime={appointment.serverTime}
        active={countdownActive}
        onExpire={onTimerExpire}
      />

      <PaymentButton
        amount={appointment.consultationFee}
        state={buttonState}
        disabled={!canPay}
        onClick={onInitiatePayment}
      />

      <PaymentSecurityInfo />
    </aside>
  );
}
