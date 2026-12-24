import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ROUTE_HELPERS } from "@/constants/routes";

export interface CheckoutHeaderProps {
  doctorId?: string;
  appointmentId?: string;
  isDemoPreview?: boolean;
}

export function CheckoutHeader({
  doctorId,
  appointmentId,
  isDemoPreview = false,
}: CheckoutHeaderProps) {
  return (
    <header className="space-y-3 border-b border-border/80 pb-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Checkout breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <li>
              {doctorId ? (
                <Link
                  href={ROUTE_HELPERS.bookDoctor(doctorId)}
                  className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Appointment Selection
                </Link>
              ) : (
                <span>Appointment Selection</span>
              )}
            </li>
            <li aria-hidden="true" className="text-muted-foreground/70">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              {appointmentId ? (
                <Link
                  href={ROUTE_HELPERS.bookingConfirmation(appointmentId)}
                  className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Reservation
                </Link>
              ) : (
                <span>Reservation</span>
              )}
            </li>
            <li aria-hidden="true" className="text-muted-foreground/70">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              <span aria-current="page" className="font-medium text-foreground">
                Payment
              </span>
            </li>
          </ol>
        </nav>

        {isDemoPreview ? (
          <Badge
            variant="outline"
            className="border-warning-border bg-warning-subtle text-warning"
          >
            Development Preview Mode
          </Badge>
        ) : null}
      </div>

      <div className="space-y-1">
        <h1 className="font-heading text-[clamp(1.5rem,2.5vw,2rem)] leading-tight font-bold tracking-tight text-foreground">
          Complete Your Payment
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Review your reserved consultation details and continue to the hosted
          SSLCommerz gateway to confirm your appointment.
        </p>
      </div>
    </header>
  );
}
