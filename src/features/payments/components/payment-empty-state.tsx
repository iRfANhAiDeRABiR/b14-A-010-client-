import Link from "next/link";
import { CalendarDays, ReceiptText, RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";

export interface PaymentEmptyStateProps {
  hasFilters: boolean;
  onClearFilters?: () => void;
}

export function PaymentEmptyState({
  hasFilters,
  onClearFilters,
}: PaymentEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-2xs">
      <span className="mb-3 inline-flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
        <ReceiptText className="size-6" aria-hidden="true" />
      </span>

      <h2 className="font-heading text-lg font-semibold text-foreground">
        {hasFilters ? "No matching transactions" : "No payment records yet"}
      </h2>

      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {hasFilters
          ? "Try adjusting your transaction search, status filter, or selected Asia/Dhaka date range."
          : "Your consultation payments and downloadable receipts will appear here after you complete a booking."}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {hasFilters && onClearFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
            className="gap-1.5"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Clear Filters</span>
          </Button>
        ) : null}

        <Button asChild className="gap-1.5">
          <Link href={PUBLIC_ROUTES.DOCTORS}>
            <Search className="size-4" aria-hidden="true" />
            <span>Find a Specialist</span>
          </Link>
        </Button>

        <Button asChild variant="outline" className="gap-1.5">
          <Link href={PATIENT_ROUTES.APPOINTMENTS}>
            <CalendarDays className="size-4" aria-hidden="true" />
            <span>View My Appointments</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
