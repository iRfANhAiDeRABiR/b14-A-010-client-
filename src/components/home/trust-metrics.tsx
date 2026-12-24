"use client";

import {
  AlertCircle,
  BadgeCheck,
  Building2,
  CalendarCheck2,
  RefreshCw,
  Star,
} from "lucide-react";

import { MetricItem } from "@/components/home/metric-item";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHomepageMetrics } from "@/features/homepage/hooks/use-homepage-metrics";

export function TrustMetrics() {
  const { metrics, isDemoPreview, isPending, isError, refetch } =
    useHomepageMetrics();

  const hasSatisfaction =
    metrics !== null && metrics.satisfactionPercentage !== null;
  const hasAverageRating =
    metrics !== null &&
    metrics.satisfactionPercentage === null &&
    metrics.averageRating !== null;

  return (
    <section
      aria-labelledby="caresync-trust-metrics-heading"
      className="relative overflow-hidden border-y border-footer-border bg-footer-bg py-14 text-footer-foreground sm:py-16 lg:py-20"
    >
      {/* Subtle architectural line accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-footer-accent/40 to-transparent"
      />

      <Container className="space-y-8">
        <div className="flex flex-col items-center gap-3 text-center">
          {isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-footer-accent/40 bg-footer-surface text-footer-accent"
            >
              Development Preview Data
            </Badge>
          ) : null}

          <h2
            id="caresync-trust-metrics-heading"
            className="font-heading text-2xl font-semibold tracking-tight text-footer-foreground sm:text-3xl"
          >
            Trusted Healthcare Access Across CareSync
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-footer-muted sm:text-base">
            Platform metrics reflect real verified specialists, active
            departments, completed consultations, and submitted patient
            feedback.
          </p>
        </div>

        {isPending ? (
          <div
            aria-label="Loading platform metrics"
            aria-busy="true"
            className="grid grid-cols-2 gap-6 lg:grid-cols-4"
          >
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={`metric-skeleton-${index}`}
                className="flex flex-col items-center gap-3 py-2"
              >
                <Skeleton className="size-11 rounded-xl bg-white/10" />
                <Skeleton className="h-10 w-24 bg-white/10" />
                <Skeleton className="h-4 w-32 bg-white/10" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border border-footer-border bg-footer-surface px-6 py-8 text-center"
          >
            <AlertCircle
              className="size-6 text-footer-accent"
              aria-hidden="true"
            />
            <p className="text-sm text-footer-muted">
              We couldn&apos;t load live platform metrics right now.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void refetch();
              }}
              className="border-footer-border bg-transparent text-footer-foreground hover:bg-white/10 hover:text-footer-foreground"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span>Try again</span>
            </Button>
          </div>
        ) : !metrics ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-footer-border bg-footer-surface px-6 py-6 text-center">
            <p className="text-sm text-footer-muted">
              Platform activity statistics will appear here once consultations
              and specialist records are published.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-y-8 divide-footer-border lg:grid-cols-4 lg:divide-x">
            <MetricItem
              icon={CalendarCheck2}
              label="Completed Consultations"
              value={metrics.completedConsultations}
            />
            <MetricItem
              icon={BadgeCheck}
              label="Verified Specialists"
              value={metrics.verifiedDoctors}
            />
            <MetricItem
              icon={Building2}
              label="Medical Departments"
              value={metrics.activeDepartments}
            />
            <MetricItem
              icon={Star}
              label={
                hasAverageRating
                  ? "Average Patient Rating"
                  : "Patient Satisfaction"
              }
              value={
                hasSatisfaction
                  ? metrics.satisfactionPercentage
                  : hasAverageRating
                    ? metrics.averageRating
                    : null
              }
              decimals={1}
              suffix={hasSatisfaction ? "%" : hasAverageRating ? " / 5" : ""}
              fallbackText="—"
              sublabel={
                !hasSatisfaction && !hasAverageRating
                  ? "Awaiting patient reviews"
                  : undefined
              }
            />
          </div>
        )}
      </Container>
    </section>
  );
}
