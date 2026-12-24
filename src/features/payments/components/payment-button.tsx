"use client";

import { CreditCard, ExternalLink, Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/utils";

export type PaymentButtonVisualState =
  | "default"
  | "initializing"
  | "redirecting"
  | "verifying"
  | "paid"
  | "expired"
  | "cancelled"
  | "retry";

export interface PaymentButtonProps {
  amount: number;
  state: PaymentButtonVisualState;
  disabled?: boolean;
  onClick: () => void;
}

export function PaymentButton({
  amount,
  state,
  disabled = false,
  onClick,
}: PaymentButtonProps) {
  const isBusy =
    state === "initializing" ||
    state === "redirecting" ||
    state === "verifying";

  const isDisabled =
    disabled ||
    isBusy ||
    state === "paid" ||
    state === "expired" ||
    state === "cancelled";

  const formattedAmount = formatCurrency(amount);

  let label: string;
  switch (state) {
    case "initializing":
      label = "Preparing Payment...";
      break;
    case "redirecting":
      label = "Redirecting to Payment Gateway...";
      break;
    case "verifying":
      label = "Verifying Payment...";
      break;
    case "paid":
      label = "Already Paid";
      break;
    case "expired":
      label = "Reservation Expired";
      break;
    case "cancelled":
      label = "Appointment Cancelled";
      break;
    case "retry":
      label = `Retry Payment ${formattedAmount}`;
      break;
    default:
      label = `Pay ${formattedAmount}`;
      break;
  }

  return (
    <Button
      type="button"
      size="lg"
      disabled={isDisabled}
      onClick={onClick}
      aria-busy={isBusy}
      aria-label={
        state === "default" || state === "retry"
          ? `${label} via hosted SSLCommerz gateway`
          : label
      }
      className="h-12 w-full gap-2 text-sm font-semibold sm:text-base"
    >
      {isBusy ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : state === "retry" ? (
        <RefreshCw className="size-4" aria-hidden="true" />
      ) : (
        <CreditCard className="size-4" aria-hidden="true" />
      )}
      <span>{label}</span>
      {!isDisabled && (state === "default" || state === "retry") ? (
        <ExternalLink className="size-3.5 opacity-85" aria-hidden="true" />
      ) : null}
    </Button>
  );
}
