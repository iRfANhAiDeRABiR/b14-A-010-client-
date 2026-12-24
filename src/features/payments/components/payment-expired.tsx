import Link from "next/link";
import { Headphones } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { ReservationExpired } from "@/features/appointments/components/reservation-expired";
import { TransactionReference } from "@/features/payments/components/transaction-reference";
import type { PaymentStatusRecord } from "@/features/payments/types/payment.types";

export interface PaymentExpiredProps {
  payment: PaymentStatusRecord;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function PaymentExpired({
  payment,
  onRefresh,
  isRefreshing = false,
}: PaymentExpiredProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <ReservationExpired
        doctorId={payment.doctor?.id}
        doctorName={payment.doctor?.name}
        onRefreshStatus={onRefresh}
        isRefreshing={isRefreshing}
      />

      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <TransactionReference
          label="Appointment Reference"
          value={payment.appointmentReference}
          copiedToastMessage="Appointment reference copied."
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Questions about an expired payment attempt?</span>
          <Button asChild variant="ghost" size="sm" className="gap-1.5 text-primary">
            <Link href={ROUTE_HELPERS.contactWithSubject("payment")}>
              <Headphones className="size-3.5" aria-hidden="true" />
              <span>Contact Support</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
