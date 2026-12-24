"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Minus,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

import { Skeleton } from "@/components/ui/skeleton";
import type { PercentageComparisonDisplay } from "@/features/admin/utils/admin-operations.utils";
import { cn } from "@/lib/utils";

export type AdminStatAccent = "emerald" | "blue" | "teal" | "violet";

const ACCENT_ICON_CLASSES: Record<AdminStatAccent, string> = {
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  blue: "bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300",
  teal: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
  violet:
    "bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300",
};

export interface AdminStatCardProps {
  icon: LucideIcon;
  accent?: AdminStatAccent;
  label: string;
  value: string | number;
  description?: string;
  comparison?: PercentageComparisonDisplay;
  sparklineData?: { value: number }[];
  href?: string;
  isLoading?: boolean;
  isEmpty?: boolean;
  className?: string;
}

export function AdminStatCard({
  icon: Icon,
  accent = "teal",
  label,
  value,
  description,
  comparison,
  sparklineData,
  href,
  isLoading = false,
  isEmpty = false,
  className,
}: AdminStatCardProps) {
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
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-3.5 w-40" />
      </div>
    );
  }

  const showSparkline = Boolean(sparklineData && sparklineData.length >= 2);

  const cardContent = (
    <div
      className={cn(
        "flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-2xs transition-colors",
        href && "hover:border-primary/40 hover:bg-card/95",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {label}
          </p>
          <p
            className={cn(
              "font-heading text-2xl font-bold tracking-tight tabular-nums",
              isEmpty ? "text-muted-foreground" : "text-foreground"
            )}
          >
            {value}
          </p>
        </div>

        <span
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-xl",
            ACCENT_ICON_CLASSES[accent]
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>

      {showSparkline && sparklineData ? (
        <div className="h-9 w-full" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={sparklineData}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="#0F766E"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : null}

      <div className="space-y-1.5">
        {comparison && comparison.direction !== "unavailable" && comparison.text ? (
          <p
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium",
              comparison.isPositive === true
                ? "text-emerald-700 dark:text-emerald-400"
                : comparison.isPositive === false
                  ? "text-rose-700 dark:text-rose-400"
                  : "text-muted-foreground"
            )}
          >
            {comparison.direction === "up" ? (
              <TrendingUp className="size-3.5 shrink-0" aria-hidden="true" />
            ) : comparison.direction === "down" ? (
              <TrendingDown className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Minus className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{comparison.text}</span>
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {description ? <span className="truncate">{description}</span> : <span />}
          {href ? (
            <ArrowUpRight
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
          ) : null}
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-ring"
      >
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
