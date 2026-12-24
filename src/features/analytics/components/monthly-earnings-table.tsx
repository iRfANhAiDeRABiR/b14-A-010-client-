"use client";

import * as React from "react";
import { ArrowUpDown, CalendarRange, Star } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { Button } from "@/components/ui/button";
import type {
  MonthlyEarningsBreakdownRow,
  OperatorAnalyticsSummary,
} from "@/features/analytics/types/analytics.types";
import {
  formatYearMonthLong,
  sortMonthlyBreakdown,
} from "@/features/analytics/utils/chart-data.utils";
import { formatCurrency } from "@/utils";

export interface MonthlyEarningsTableProps {
  rows?: readonly MonthlyEarningsBreakdownRow[];
  summary: OperatorAnalyticsSummary;
}

export function MonthlyEarningsTable({
  rows,
  summary,
}: MonthlyEarningsTableProps) {
  const [sortDirection, setSortDirection] = React.useState<"desc" | "asc">(
    "desc"
  );

  const orderedRows = React.useMemo(
    () => sortMonthlyBreakdown(rows, sortDirection),
    [rows, sortDirection]
  );

  const currency = summary.currency || "BDT";

  return (
    <DashboardSection
      title="Monthly Earnings Breakdown"
      description="Month-by-month verified consultation counts, paid transactions, and gross revenue."
      action={
        orderedRows.length > 1 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"))
            }
            className="gap-1.5 text-xs"
          >
            <ArrowUpDown className="size-3.5" aria-hidden="true" />
            <span>
              {sortDirection === "desc" ? "Newest First" : "Chronological"}
            </span>
          </Button>
        ) : null
      }
    >
      {orderedRows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-4 py-10 text-center">
          <CalendarRange
            className="mb-2 size-6 text-primary"
            aria-hidden="true"
          />
          <p className="font-heading text-sm font-semibold text-foreground">
            No monthly breakdown rows available
          </p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            Monthly appointment and verified revenue summaries appear here once consultations occur in the selected range.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Data Table (Accessible Chart Equivalent) */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <th scope="col" className="px-4 py-3">
                      Month
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Appointments
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Completed
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Cancelled
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Paid
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Verified Revenue
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Avg Rating
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {orderedRows.map((row) => {
                    const monthLabel =
                      row.label || formatYearMonthLong(row.year, row.month);
                    return (
                      <tr
                        key={`${row.year}-${row.month}`}
                        className="border-b border-border/75 transition-colors last:border-b-0 hover:bg-muted/20"
                      >
                        <th
                          scope="row"
                          className="px-4 py-3 font-medium text-foreground"
                        >
                          {monthLabel}
                        </th>
                        <td className="px-4 py-3 text-right tabular-nums text-foreground">
                          {row.totalAppointments}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-foreground">
                          {row.completedAppointments}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                          {row.cancelledAppointments}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-foreground">
                          {row.paidTransactions}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums text-foreground">
                          {formatCurrency(row.revenue, { currency })}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {row.averageRating !== null &&
                          row.averageRating !== undefined ? (
                            <span className="inline-flex items-center justify-end gap-1 font-medium text-foreground">
                              <Star
                                className="size-3.5 fill-rating text-rating"
                                aria-hidden="true"
                              />
                              <span>{row.averageRating.toFixed(1)}</span>
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                <tfoot>
                  <tr className="border-t-2 border-border bg-muted/35 font-semibold text-foreground">
                    <th scope="row" className="px-4 py-3 text-xs uppercase">
                      Period Total
                    </th>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {summary.totalAppointments}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {summary.completedAppointments}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {summary.cancelledAppointments}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {summary.paidTransactions}
                    </td>
                    <td className="px-4 py-3 text-right font-heading font-bold tabular-nums">
                      {formatCurrency(summary.totalRevenue, { currency })}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {summary.averageRating !== null &&
                      summary.averageRating !== undefined &&
                      summary.totalReviews > 0
                        ? `${summary.averageRating.toFixed(1)} / 5`
                        : "—"}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Financial Breakdown Cards */}
          <div className="space-y-3 md:hidden">
            {orderedRows.map((row) => {
              const monthLabel =
                row.label || formatYearMonthLong(row.year, row.month);
              return (
                <article
                  key={`${row.year}-${row.month}`}
                  className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2.5">
                    <h4 className="font-heading text-sm font-semibold text-foreground">
                      {monthLabel}
                    </h4>
                    <span className="font-heading text-base font-bold text-foreground tabular-nums">
                      {formatCurrency(row.revenue, { currency })}
                    </span>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Appointments</dt>
                      <dd className="font-semibold text-foreground tabular-nums">
                        {row.totalAppointments}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Completed</dt>
                      <dd className="font-semibold text-foreground tabular-nums">
                        {row.completedAppointments}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Verified Paid</dt>
                      <dd className="font-semibold text-foreground tabular-nums">
                        {row.paidTransactions}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Avg Rating</dt>
                      <dd className="font-semibold text-foreground tabular-nums">
                        {row.averageRating !== null &&
                        row.averageRating !== undefined
                          ? `${row.averageRating.toFixed(1)} / 5`
                          : "—"}
                      </dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        </>
      )}
    </DashboardSection>
  );
}
