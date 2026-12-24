"use client";

import {
  CalendarDays,
  CircleCheck,
  Clock,
  Wallet,
} from "lucide-react";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { PATIENT_ROUTES } from "@/constants/routes";
import type { PatientPaymentSummary } from "@/features/payments/types/payment.types";
import { formatBdtAmount } from "@/features/payments/utils/payment-format.utils";

export interface PaymentStatsProps {
  summary: PatientPaymentSummary | null;
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
}

export function PaymentStats({
  summary,
  isLoading,
  isError,
  onRetry,
}: PaymentStatsProps) {
  if (isError && !summary) {
    return (
      <DashboardError
        title="Unable to load payment summary"
        message="We could not retrieve your verified financial totals right now. Retry below."
        onRetry={onRetry}
      />
    );
  }

  return (
    <div
      aria-label="Financial summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <DashboardStatCard
        icon={Wallet}
        label="Total Paid"
        value={
          isLoading
            ? "—"
            : formatBdtAmount(summary?.totalPaidAmount, summary?.currency)
        }
        description="Verified successful payments"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={CircleCheck}
        label="Paid Transactions"
        value={isLoading ? "—" : (summary?.paidTransactionCount ?? 0)}
        description="Confirmed receipts issued"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={Clock}
        label="Pending Payments"
        value={isLoading ? "—" : (summary?.pendingPaymentCount ?? 0)}
        description="Active unpaid reservations"
        href={`${PATIENT_ROUTES.APPOINTMENTS}?group=pending_payment`}
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={CalendarDays}
        label="This Month"
        value={
          isLoading
            ? "—"
            : formatBdtAmount(summary?.currentMonthPaidAmount, summary?.currency)
        }
        description="Verified spend (Asia/Dhaka month)"
        isLoading={isLoading}
      />
    </div>
  );
}
