import Link from "next/link";
import { AlertCircle, BarChart3, RefreshCw, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function ChartLoading({
  heightClassName = "h-[260px]",
}: {
  heightClassName?: string;
}) {
  return (
    <div
      aria-label="Loading chart data"
      aria-busy="true"
      className={cn(
        "flex w-full flex-col justify-end gap-3 rounded-xl border border-border/60 bg-muted/20 p-4",
        heightClassName
      )}
    >
      <div className="flex h-full items-end gap-2">
        <Skeleton className="h-[38%] flex-1 rounded-t-md" />
        <Skeleton className="h-[62%] flex-1 rounded-t-md" />
        <Skeleton className="h-[48%] flex-1 rounded-t-md" />
        <Skeleton className="h-[78%] flex-1 rounded-t-md" />
        <Skeleton className="h-[58%] flex-1 rounded-t-md" />
        <Skeleton className="h-[88%] flex-1 rounded-t-md" />
      </div>
      <div className="flex justify-between gap-2">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-3 flex-1 rounded" />
        ))}
      </div>
    </div>
  );
}

export function ChartEmptyState({
  icon: Icon = BarChart3,
  title = "No data available",
  message,
  actionHref,
  actionLabel,
  onAction,
  heightClassName = "min-h-[240px]",
}: {
  icon?: LucideIcon;
  title?: string;
  message: string;
  actionHref?: string;
  actionLabel?: string;
  onAction?: () => void;
  heightClassName?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center",
        heightClassName
      )}
    >
      <Icon className="mb-2 size-6 text-primary" aria-hidden="true" />
      <p className="font-heading text-sm font-semibold text-foreground">
        {title}
      </p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
        {message}
      </p>
      {actionHref && actionLabel ? (
        <Button asChild size="sm" variant="outline" className="mt-3">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      ) : onAction && actionLabel ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onAction}
          className="mt-3"
        >
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function ChartErrorState({
  title = "Unable to display chart",
  message,
  onRetry,
  heightClassName = "min-h-[240px]",
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  heightClassName?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-destructive-border/70 bg-destructive-subtle/30 px-4 py-8 text-center",
        heightClassName
      )}
    >
      <AlertCircle
        className="mb-2 size-6 text-destructive"
        aria-hidden="true"
      />
      <p className="font-heading text-sm font-semibold text-foreground">
        {title}
      </p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
        {message}
      </p>
      {onRetry ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onRetry}
          className="mt-3 gap-1.5"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          <span>Retry</span>
        </Button>
      ) : null}
    </div>
  );
}
