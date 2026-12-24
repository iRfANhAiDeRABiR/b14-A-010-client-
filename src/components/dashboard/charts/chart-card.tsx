"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ChartCardProps {
  title: string;
  description?: string;
  badge?: string;
  summaryValue?: string | number;
  summaryLabel?: string;
  action?: React.ReactNode;
  srSummary?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Reusable chart shell shared across Operator Analytics (Step 16) and future Admin Analytics.
 * Provides semantic headings, accessible figure labeling, optional key metric callout,
 * and consistent layout bounds so Recharts containers maintain valid non-zero dimensions.
 */
export function ChartCard({
  title,
  description,
  badge,
  summaryValue,
  summaryLabel,
  action,
  srSummary,
  className,
  children,
}: ChartCardProps) {
  const headingId = React.useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "flex h-full min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xs",
        className
      )}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                id={headingId}
                className="font-heading text-base font-semibold text-foreground"
              >
                {title}
              </h3>
              {badge ? (
                <Badge variant="outline" className="text-[11px] font-medium">
                  {badge}
                </Badge>
              ) : null}
            </div>
            {description ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>

          {action ? <div className="shrink-0">{action}</div> : null}
        </div>

        {summaryValue !== undefined ? (
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-heading text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {summaryValue}
            </span>
            {summaryLabel ? (
              <span className="text-xs text-muted-foreground">
                {summaryLabel}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {srSummary ? <p className="sr-only">{srSummary}</p> : null}

      <div className="min-w-0 flex-1">{children}</div>
    </section>
  );
}

export function ChartContainer({
  ariaLabel,
  heightClassName = "h-[260px] sm:h-[280px]",
  className,
  children,
}: {
  ariaLabel: string;
  heightClassName?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={cn("w-full min-w-0", heightClassName, className)}
    >
      {children}
    </div>
  );
}
