import Link from "next/link";
import { CalendarX2, RefreshCw, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";

export interface ReservationExpiredProps {
  doctorId?: string;
  doctorName?: string;
  onRefreshStatus?: () => void;
  isRefreshing?: boolean;
}

export function ReservationExpired({
  doctorId,
  doctorName,
  onRefreshStatus,
  isRefreshing = false,
}: ReservationExpiredProps) {
  return (
    <div
      role="alert"
      className="space-y-4 rounded-2xl border border-destructive-border bg-destructive-subtle/40 p-5 sm:p-6"
    >
      <div className="flex items-start gap-3.5">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-destructive shadow-2xs">
          <CalendarX2 className="size-5" aria-hidden="true" />
        </span>

        <div className="space-y-1">
          <h3 className="font-heading text-base font-semibold text-foreground">
            Your reservation has expired
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The temporary hold on this consultation slot ended before payment
            was completed. Select a new open appointment time
            {doctorName ? ` with ${doctorName}` : ""} to continue.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {doctorId ? (
          <Button asChild size="sm">
            <Link href={ROUTE_HELPERS.bookDoctor(doctorId)}>
              Choose Another Appointment Time
            </Link>
          </Button>
        ) : null}

        <Button asChild variant="outline" size="sm" className="gap-1.5 bg-card">
          <Link href={PUBLIC_ROUTES.DOCTORS}>
            <Stethoscope className="size-3.5" aria-hidden="true" />
            <span>Find Specialists</span>
          </Link>
        </Button>

        {onRefreshStatus ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isRefreshing}
            onClick={onRefreshStatus}
            className="gap-1.5 text-xs text-muted-foreground"
          >
            <RefreshCw
              className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Recheck Status</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
