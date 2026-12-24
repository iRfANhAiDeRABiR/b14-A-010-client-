import * as React from "react";
import {
  AlertOctagon,
  Ban,
  CheckCircle2,
  Clock,
  FileEdit,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PRIVATE_ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { OperatorVerificationDisplayStatus } from "@/types/dashboard";

export function DashboardEmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon | React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
      action={action}
      compact
      className={className}
    />
  );
}

export function DashboardError({
  title = "Unable to load dashboard content",
  message,
  onRetry,
  homeHref = PRIVATE_ROUTES.DASHBOARD,
  homeLabel = "Return to Overview",
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  homeHref?: string;
  homeLabel?: string;
}) {
  return (
    <ErrorState
      title={title}
      message={message}
      onRetry={onRetry}
      homeHref={homeHref}
      homeLabel={homeLabel}
    />
  );
}

export function DashboardLoading() {
  return (
    <div
      aria-label="Loading CareSync dashboard"
      aria-busy="true"
      className="flex min-h-screen bg-background"
    >
      {/* Desktop Sidebar Skeleton */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-border bg-card p-4 lg:flex">
        <Skeleton className="h-9 w-36" />
        <div className="mt-6 space-y-2.5">
          {Array.from({ length: 7 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-xl" />
          ))}
        </div>
        <div className="mt-auto space-y-2 border-t border-border pt-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-9 w-full rounded-xl" />
        </div>
      </aside>

      {/* Main Column Skeleton */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] items-center justify-between border-b border-border bg-card px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-5 w-44" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-lg" />
            <Skeleton className="h-9 w-32 rounded-full" />
          </div>
        </header>

        <main className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="space-y-2 border-b border-border pb-5">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-2xl" />
            ))}
          </div>

          <Skeleton className="h-64 w-full rounded-2xl" />
        </main>
      </div>
    </div>
  );
}

const VERIFICATION_STATUS_STYLES: Record<
  OperatorVerificationDisplayStatus,
  { icon: LucideIcon; className: string }
> = {
  "Not Submitted": {
    icon: FileEdit,
    className: "border-border bg-muted text-muted-foreground",
  },
  Pending: {
    icon: Clock,
    className: "border-warning-border bg-warning-subtle text-warning",
  },
  Approved: {
    icon: CheckCircle2,
    className: "border-success-border bg-success-subtle text-success",
  },
  Rejected: {
    icon: Ban,
    className:
      "border-destructive-border bg-destructive-subtle text-destructive",
  },
  Verified: {
    icon: ShieldCheck,
    className: "border-primary/30 bg-accent text-primary",
  },
  Suspended: {
    icon: AlertOctagon,
    className:
      "border-destructive-border bg-destructive-subtle text-destructive",
  },
};

export function VerificationStatusBadge({
  status,
  className,
}: {
  status: OperatorVerificationDisplayStatus;
  className?: string;
}) {
  const meta = VERIFICATION_STATUS_STYLES[status];
  const Icon = meta.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        meta.className,
        className
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </Badge>
  );
}
