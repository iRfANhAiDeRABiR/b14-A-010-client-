import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  homeHref?: string;
  homeLabel?: string;
  action?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  homeHref,
  homeLabel = "Back to Home",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-2xl border border-destructive-border bg-card px-6 py-12 text-center shadow-xs sm:px-10",
        className
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-destructive-border bg-destructive-subtle text-destructive">
        <AlertCircle className="size-6" aria-hidden="true" />
      </div>

      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground text-pretty">
        {message}
      </p>

      {onRetry || homeHref || action ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry ? (
            <Button type="button" onClick={onRetry}>
              <RefreshCw aria-hidden="true" />
              {retryLabel}
            </Button>
          ) : null}

          {homeHref ? (
            <Button variant="outline" asChild>
              <Link href={homeHref}>
                <ArrowLeft aria-hidden="true" />
                {homeLabel}
              </Link>
            </Button>
          ) : null}

          {action}
        </div>
      ) : null}
    </div>
  );
}
