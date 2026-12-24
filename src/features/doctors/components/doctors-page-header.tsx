import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface DoctorsPageHeaderProps {
  isDemoPreview?: boolean;
}

export function DoctorsPageHeader({
  isDemoPreview = false,
}: DoctorsPageHeaderProps) {
  return (
    <section
      aria-labelledby="find-specialists-heading"
      className="border-b border-border/70 bg-hero-bg/75 py-8 sm:py-10"
    >
      <Container>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                <li>
                  <Link
                    href={PUBLIC_ROUTES.HOME}
                    className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    Home
                  </Link>
                </li>
                <li
                  aria-hidden="true"
                  className="inline-flex items-center text-muted-foreground/70"
                >
                  <ChevronRight className="size-3.5" />
                </li>
                <li>
                  <span
                    aria-current="page"
                    className="font-medium text-foreground"
                  >
                    Find Specialists
                  </span>
                </li>
              </ol>
            </nav>

            {isDemoPreview ? (
              <Badge
                variant="outline"
                className="border-warning-border bg-warning-subtle text-warning"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>

          <div className="max-w-3xl space-y-2">
            <h1
              id="find-specialists-heading"
              className="font-heading text-[clamp(1.875rem,3.2vw,2.75rem)] leading-[1.15] font-bold tracking-tight text-foreground"
            >
              Find Your Specialist
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore verified medical specialists, compare consultation fees,
              and choose online or in-person care that fits your schedule.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
