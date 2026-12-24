"use client";

import * as React from "react";
import Link from "next/link";
import { Stethoscope } from "lucide-react";

import {
  ChartCard,
  ChartEmptyState,
  ChartLoading,
} from "@/components/dashboard/charts";
import { DepartmentIcon } from "@/components/departments/department-icon";
import { Button } from "@/components/ui/button";
import {
  resolveDepartmentAccentKey,
  resolveSafeDepartmentIconKey,
} from "@/constants/admin";
import { ADMIN_ROUTES } from "@/constants/routes";
import type { AdminTopSpecialty } from "@/features/admin/types/admin-operations.types";

export interface AdminTopSpecialtiesChartProps {
  data: readonly AdminTopSpecialty[] | undefined;
  periodLabel: string;
  isLoading?: boolean;
}

const DEFAULT_DISPLAY_LIMIT = 6;

export function AdminTopSpecialtiesChart({
  data,
  periodLabel,
  isLoading = false,
}: AdminTopSpecialtiesChartProps) {
  const [showAll, setShowAll] = React.useState(false);

  const items = React.useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    return [...data].sort((a, b) => b.appointmentCount - a.appointmentCount);
  }, [data]);

  const maxCount = Math.max(1, items[0]?.appointmentCount ?? 1);
  const hasMore = items.length > DEFAULT_DISPLAY_LIMIT;
  const visibleItems = showAll ? items : items.slice(0, DEFAULT_DISPLAY_LIMIT);

  return (
    <ChartCard
      title="Top Medical Specialties"
      description={`Most frequently booked departments during ${periodLabel}.`}
      action={
        hasMore ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAll((prev) => !prev)}
            className="h-7 text-xs"
          >
            {showAll ? "Show Top 6" : `View All (${items.length})`}
          </Button>
        ) : undefined
      }
      srSummary={
        items.length > 0
          ? items
              .slice(0, 5)
              .map(
                (item, idx) =>
                  `${idx + 1}. ${item.name}: ${item.appointmentCount} bookings`
              )
              .join(", ")
          : "No specialty booking data is available yet."
      }
    >
      {isLoading ? (
        <ChartLoading heightClassName="h-[260px]" />
      ) : items.length === 0 ? (
        <ChartEmptyState
          icon={Stethoscope}
          title="No specialty bookings yet"
          message="No specialty booking data is available yet."
          heightClassName="min-h-[260px]"
        />
      ) : (
        <ul className="space-y-3" aria-label="Top booked medical specialties">
          {visibleItems.map((specialty, index) => {
            const safeIcon = resolveSafeDepartmentIconKey(specialty.icon);
            const accent = resolveDepartmentAccentKey(safeIcon);
            const barWidthPct = Math.max(
              6,
              Math.round((specialty.appointmentCount / maxCount) * 100)
            );
            const targetHref = specialty.slug
              ? `${ADMIN_ROUTES.BOOKINGS}?department=${encodeURIComponent(specialty.slug)}`
              : ADMIN_ROUTES.DEPARTMENTS;

            return (
              <li key={`${specialty.departmentId ?? specialty.name}-${index}`}>
                <Link
                  href={targetHref}
                  className="group block rounded-xl border border-border/70 bg-muted/20 p-3 transition-colors hover:border-primary/35 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="w-5 text-xs font-bold text-muted-foreground tabular-nums">
                        #{index + 1}
                      </span>
                      <DepartmentIcon
                        iconKey={safeIcon}
                        accentKey={accent}
                        size="sm"
                      />
                      <span className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                        {specialty.name}
                      </span>
                    </div>

                    <div className="shrink-0 text-right text-xs tabular-nums">
                      <span className="font-semibold text-foreground">
                        {specialty.appointmentCount}
                      </span>
                      {typeof specialty.percentage === "number" ? (
                        <span className="ml-1.5 text-muted-foreground">
                          ({specialty.percentage}%)
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-[width]"
                      style={{ width: `${barWidthPct}%` }}
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </ChartCard>
  );
}
