"use client";

import Link from "next/link";
import {
  AlertCircle,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  CreditCard,
} from "lucide-react";

import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES } from "@/constants/routes";
import type { PatientAnalyticsSummary } from "@/features/patient/types/patient.types";
import type { PatientPaymentSummary } from "@/features/payments/types/payment.types";
import { formatCurrency } from "@/utils";

export interface PatientStatsProps {
  analytics: PatientAnalyticsSummary | null;
  paymentSummary?: PatientPaymentSummary | null;
  savedCountFallback: number;
  isLoading: boolean;
}

export function PatientStats({
  analytics,
  paymentSummary,
  savedCountFallback,
  isLoading,
}: PatientStatsProps) {
  const upcomingCount = analytics?.upcomingAppointments ?? 0;
  const completedCount = analytics?.completedAppointments ?? 0;
  const totalPaid =
    paymentSummary?.totalPaidAmount ?? analytics?.totalPaidAmount ?? 0;
  const savedSpecialists = analytics?.savedSpecialists ?? savedCountFallback;
  const pendingPayments =
    analytics?.pendingPayments ?? paymentSummary?.pendingPaymentCount ?? 0;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={CalendarClock}
          label="Upcoming Appointments"
          value={isLoading ? "—" : upcomingCount}
          description="Confirmed & active bookings"
          href={`${PATIENT_ROUTES.APPOINTMENTS}?group=upcoming`}
          isLoading={isLoading}
        />
        <DashboardStatCard
          icon={CheckCircle2}
          label="Completed Consultations"
          value={isLoading ? "—" : completedCount}
          description="Visits with clinical history"
          href={`${PATIENT_ROUTES.APPOINTMENTS}?group=completed`}
          isLoading={isLoading}
        />
        <DashboardStatCard
          icon={CreditCard}
          label="Total Consultation Spend"
          value={isLoading ? "—" : formatCurrency(totalPaid)}
          description="View payment history & receipts"
          href={PATIENT_ROUTES.PAYMENTS}
          isLoading={isLoading}
        />
        <DashboardStatCard
          icon={BookmarkCheck}
          label="Saved Specialists"
          value={isLoading ? "—" : savedSpecialists}
          description="Bookmarked for quick rebooking"
          href={PATIENT_ROUTES.SAVED}
          isLoading={isLoading}
        />
      </div>

      {!isLoading && pendingPayments > 0 ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-border bg-warning-subtle/50 px-4 py-3 text-sm"
        >
          <div className="flex items-center gap-2.5 text-warning">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <p className="font-medium text-foreground">
              You have {pendingPayments} pending{" "}
              {pendingPayments === 1 ? "reservation" : "reservations"} awaiting
              payment before the hold expires.
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0">
            <Link href={`${PATIENT_ROUTES.APPOINTMENTS}?group=pending_payment`}>
              Review Pending Reservations
            </Link>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
