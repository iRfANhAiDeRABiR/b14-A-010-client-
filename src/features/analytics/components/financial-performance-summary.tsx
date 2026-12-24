"use client";

import { BadgeDollarSign, ShieldCheck } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import type {
  AnalyticsPeriodComparison,
  OperatorAnalyticsSummary,
} from "@/features/analytics/types/analytics.types";
import { calculateAveragePaymentAmount } from "@/features/analytics/utils/analytics-format.utils";
import { formatCurrency } from "@/utils";

export interface FinancialPerformanceSummaryProps {
  summary: OperatorAnalyticsSummary;
  comparison?: AnalyticsPeriodComparison | null;
}

export function FinancialPerformanceSummary({
  summary,
  comparison,
}: FinancialPerformanceSummaryProps) {
  const currency = summary.currency || "BDT";
  const avgPayment = calculateAveragePaymentAmount(
    summary.totalRevenue,
    summary.paidTransactions
  );
  const previousRevenue = comparison?.revenue?.previous ?? null;

  return (
    <DashboardSection
      title="Financial Performance Summary"
      description="Verified gross consultation revenue derived strictly from confirmed paid transactions."
    >
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1 rounded-xl border border-border/80 bg-muted/25 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Gross Verified Revenue
            </p>
            <p className="font-heading text-xl font-bold text-foreground tabular-nums">
              {formatCurrency(summary.totalRevenue, { currency })}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Verified paid appointments only
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-border/80 bg-muted/25 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Verified Paid Consultations
            </p>
            <p className="font-heading text-xl font-bold text-foreground tabular-nums">
              {summary.paidTransactions.toLocaleString("en-US")}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Excludes unpaid & cancelled holds
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-border/80 bg-muted/25 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Average Paid Consultation
            </p>
            <p className="font-heading text-xl font-bold text-foreground tabular-nums">
              {avgPayment !== null
                ? formatCurrency(avgPayment, { currency })
                : "—"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Gross verified total / paid transactions
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-border/80 bg-muted/25 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Prior Comparable Period
            </p>
            <p className="font-heading text-xl font-bold text-foreground tabular-nums">
              {previousRevenue !== null
                ? formatCurrency(previousRevenue, { currency })
                : "—"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {comparison?.previousLabel
                ? comparison.previousLabel
                : "Not provided for current range"}
            </p>
          </div>
        </div>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            <strong className="font-medium text-foreground">
              Accounting Note:
            </strong>{" "}
            Totals display gross verified consultation revenue grouped by
            verified payment timestamp. Unpaid pending holds, failed payments,
            and unpaid cancellations are excluded.
          </span>
          <BadgeDollarSign className="hidden" aria-hidden="true" />
        </p>
      </div>
    </DashboardSection>
  );
}
