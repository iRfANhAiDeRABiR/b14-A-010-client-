import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";

export interface BookingHeaderProps {
  doctorId?: string;
  doctorName?: string;
  title?: string;
  description?: string;
  currentBreadcrumbLabel?: string;
  isDemoPreview?: boolean;
}

export function BookingHeader({
  doctorId,
  doctorName,
  title = "Book Your Appointment",
  description = "Choose your preferred consultation time and review your appointment details before continuing to payment.",
  currentBreadcrumbLabel = "Book Appointment",
  isDemoPreview = false,
}: BookingHeaderProps) {
  return (
    <header className="space-y-3 border-b border-border/80 pb-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <li>
              <Link
                href={PUBLIC_ROUTES.HOME}
                className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted-foreground/70">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              <Link
                href={PUBLIC_ROUTES.DOCTORS}
                className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
              >
                Find Specialists
              </Link>
            </li>
            {doctorId && doctorName ? (
              <>
                <li aria-hidden="true" className="text-muted-foreground/70">
                  <ChevronRight className="size-3.5" />
                </li>
                <li>
                  <Link
                    href={ROUTE_HELPERS.doctorDetails(doctorId)}
                    className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {doctorName}
                  </Link>
                </li>
              </>
            ) : null}
            <li aria-hidden="true" className="text-muted-foreground/70">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              <span aria-current="page" className="font-medium text-foreground">
                {currentBreadcrumbLabel}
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
          {title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
    </header>
  );
}
