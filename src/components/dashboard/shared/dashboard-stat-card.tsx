import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface DashboardStatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  description?: string;
  comparison?: string;
  href?: string;
  isLoading?: boolean;
  className?: string;
}

export function DashboardStatCard({
  icon: Icon,
  label,
  value,
  description,
  comparison,
  href,
  isLoading = false,
  className,
}: DashboardStatCardProps) {
  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="size-9 rounded-xl" />
        </div>
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-3.5 w-36" />
      </div>
    );
  }

  const content = (
    <div
      className={cn(
        "flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-2xs transition-colors",
        href && "hover:border-primary/35 hover:bg-card/90",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>

      <div className="space-y-1">
        <p className="font-heading text-2xl font-bold tracking-tight text-foreground">
          {value}
        </p>

        {comparison ? (
          <p className="text-xs font-medium text-primary">{comparison}</p>
        ) : null}

        {description ? (
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">{description}</span>
            {href ? (
              <ArrowUpRight
                className="size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block h-full outline-none focus-visible:rounded-2xl focus-visible:ring-3 focus-visible:ring-ring/30"
      >
        {content}
      </Link>
    );
  }

  return content;
}
