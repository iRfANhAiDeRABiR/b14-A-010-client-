"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Layers,
  LifeBuoy,
  Plus,
  ReceiptText,
  Stethoscope,
  Users,
} from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { QuickActionCard } from "@/components/dashboard/shared/quick-action-card";
import { VerificationBadge } from "@/components/doctors/verification-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { DepartmentFormDialog } from "@/features/admin/components/departments/department-form-dialog";
import { DoctorApplicationStatusBadge } from "@/features/admin/components/shared/doctor-application-status-badge";
import { TicketStatusBadge } from "@/features/admin/components/tickets/ticket-status-badge";
import { useAdminAppointments } from "@/features/admin/hooks/use-admin-appointments";
import { useAdminDoctors } from "@/features/admin/hooks/use-admin-doctors";
import { useAdminTickets } from "@/features/admin/hooks/use-admin-tickets";
import { useAdminTransactions } from "@/features/admin/hooks/use-admin-transactions";
import type { AdminAnalyticsSummary } from "@/features/admin/types/admin-operations.types";
import { getTransactionStatusBadgeConfig } from "@/features/admin/utils/admin-operations.utils";
import { formatCurrency, formatDate } from "@/utils/format";

export interface AdminOverviewQueuesProps {
  summary?: AdminAnalyticsSummary;
}

const PREVIEW_LIMIT = 5;

export function AdminOverviewQueues({ summary }: AdminOverviewQueuesProps) {
  const [addDepartmentOpen, setAddDepartmentOpen] = React.useState(false);

  const appointmentsQuery = useAdminAppointments({
    datePreset: "all",
    sort: "newest",
    page: 1,
    limit: PREVIEW_LIMIT,
  });

  const transactionsQuery = useAdminTransactions({
    datePreset: "all",
    sort: "newest",
    page: 1,
    limit: PREVIEW_LIMIT,
  });

  const pendingDoctorsQuery = useAdminDoctors({
    tab: "pending",
    verification: "all",
    accountStatus: "all",
    sort: "newest",
    page: 1,
    limit: PREVIEW_LIMIT,
  });

  const ticketsQuery = useAdminTickets({
    datePreset: "all",
    sort: "newest",
    page: 1,
    limit: PREVIEW_LIMIT,
  });

  const pendingDoctorsCount =
    summary?.pendingDoctorApplications ??
    pendingDoctorsQuery.summary?.pendingApplications ??
    "—";
  const activeDoctorsCount =
    summary?.totalDoctors ?? pendingDoctorsQuery.summary?.totalDoctors ?? "—";
  const unresolvedTicketsCount =
    summary?.unresolvedTickets ??
    (ticketsQuery.summary
      ? ticketsQuery.summary.open + ticketsQuery.summary.inProgress
      : "—");
  const activeDepartmentsCount = summary?.activeDepartments ?? "—";
  const suspendedUsersCount = summary?.suspendedUsers ?? "—";

  return (
    <div className="space-y-6">
      {/* Compact Management Activity Summary */}
      <section
        aria-labelledby="management-summary-heading"
        className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h2
              id="management-summary-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Management Summary
            </h2>
            <p className="text-xs text-muted-foreground">
              Authoritative governance counts across accounts, verification, and
              support queues.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAddDepartmentOpen(true)}
          >
            <Plus className="mr-1.5 size-3.5" aria-hidden="true" />
            Add Department
          </Button>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
            <dt className="text-[11px] font-medium text-muted-foreground">
              Pending Doctor Apps
            </dt>
            <dd className="mt-1 font-heading text-lg font-bold text-foreground tabular-nums">
              {pendingDoctorsCount}
            </dd>
          </div>
          <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
            <dt className="text-[11px] font-medium text-muted-foreground">
              Active Specialists
            </dt>
            <dd className="mt-1 font-heading text-lg font-bold text-foreground tabular-nums">
              {activeDoctorsCount}
            </dd>
          </div>
          <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
            <dt className="text-[11px] font-medium text-muted-foreground">
              Unresolved Tickets
            </dt>
            <dd className="mt-1 font-heading text-lg font-bold text-foreground tabular-nums">
              {unresolvedTicketsCount}
            </dd>
          </div>
          <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
            <dt className="text-[11px] font-medium text-muted-foreground">
              Active Departments
            </dt>
            <dd className="mt-1 font-heading text-lg font-bold text-foreground tabular-nums">
              {activeDepartmentsCount}
            </dd>
          </div>
          <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
            <dt className="text-[11px] font-medium text-muted-foreground">
              Suspended Accounts
            </dt>
            <dd className="mt-1 font-heading text-lg font-bold text-foreground tabular-nums">
              {suspendedUsersCount}
            </dd>
          </div>
        </dl>
      </section>

      {/* Recent Appointments & Recent Transactions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section
          aria-labelledby="recent-appointments-heading"
          className="flex flex-col rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/80 px-5 py-4">
            <div>
              <h2
                id="recent-appointments-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Recent Appointments
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest platform consultations (privacy-minimized overview)
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
              <Link href={ADMIN_ROUTES.BOOKINGS}>
                <span>View All Appointments</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex-1 divide-y divide-border/70 p-2">
            {appointmentsQuery.isPending ? (
              <p className="p-3 text-xs text-muted-foreground">
                Loading recent appointments…
              </p>
            ) : appointmentsQuery.isError ? (
              <p className="p-3 text-xs text-destructive">
                Unable to load recent appointments.
              </p>
            ) : appointmentsQuery.appointments.length === 0 ? (
              <p className="px-3 py-8 text-center text-xs text-muted-foreground">
                No appointments found yet.
              </p>
            ) : (
              appointmentsQuery.appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex flex-col gap-2 rounded-xl px-3 py-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {apt.bookingReference}
                      </span>
                      <StatusBadge status={apt.appointmentStatus} />
                    </div>
                    <p className="truncate text-xs text-foreground">
                      {apt.patient.name} → {apt.doctor.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {apt.department.name} · {formatDate(apt.startAt)}
                    </p>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                  >
                    <Link href={ROUTE_HELPERS.adminBookingDetails(apt.id)}>
                      View Details
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </div>
        </section>

        <section
          aria-labelledby="recent-transactions-heading"
          className="flex flex-col rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/80 px-5 py-4">
            <div>
              <h2
                id="recent-transactions-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Recent Transactions
              </h2>
              <p className="text-xs text-muted-foreground">
                Recent verified payments and gateway attempts
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
              <Link href={ADMIN_ROUTES.TRANSACTIONS}>
                <span>View All Transactions</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex-1 divide-y divide-border/70 p-2">
            {transactionsQuery.isPending ? (
              <p className="p-3 text-xs text-muted-foreground">
                Loading recent transactions…
              </p>
            ) : transactionsQuery.isError ? (
              <p className="p-3 text-xs text-destructive">
                Unable to load recent transactions.
              </p>
            ) : transactionsQuery.transactions.length === 0 ? (
              <p className="px-3 py-8 text-center text-xs text-muted-foreground">
                No payment transactions recorded yet.
              </p>
            ) : (
              transactionsQuery.transactions.map((txn) => {
                const statusCfg = getTransactionStatusBadgeConfig(
                  txn.transactionStatus
                );
                return (
                  <div
                    key={txn.id}
                    className="flex flex-col gap-2 rounded-xl px-3 py-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-mono text-xs font-semibold text-foreground">
                          {txn.transactionId}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[11px] font-semibold ${statusCfg.className}`}
                        >
                          {statusCfg.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(txn.amount, { currency: txn.currency })}{" "}
                        · {formatDate(txn.paidAt ?? txn.createdAt)} ·{" "}
                        {txn.bookingReference}
                      </p>
                    </div>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                    >
                      <Link href={ROUTE_HELPERS.adminTransactionDetails(txn.id)}>
                        View Details
                      </Link>
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Pending Applications & Recent Support Tickets */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section
          aria-labelledby="recent-doctor-applications-heading"
          className="flex flex-col rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/80 px-5 py-4">
            <div>
              <h2
                id="recent-doctor-applications-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Pending Doctor Applications
              </h2>
              <p className="text-xs text-muted-foreground">
                Specialist onboarding credentials awaiting review
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
              <Link href={ADMIN_ROUTES.DOCTORS}>
                <span>View Queue</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex-1 divide-y divide-border/70 p-2">
            {pendingDoctorsQuery.isPending ? (
              <p className="p-3 text-xs text-muted-foreground">
                Loading pending applications…
              </p>
            ) : pendingDoctorsQuery.doctors.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
                <Stethoscope
                  className="size-7 text-muted-foreground/60"
                  aria-hidden="true"
                />
                <p className="text-xs text-muted-foreground">
                  No pending doctor applications require review.
                </p>
              </div>
            ) : (
              pendingDoctorsQuery.doctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="flex flex-col gap-2 rounded-xl px-3 py-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {doctor.name}
                      </span>
                      <VerificationBadge
                        isVerified={doctor.isVerified}
                        variant="inline"
                      />
                      <DoctorApplicationStatusBadge
                        status={doctor.applicationStatus}
                      />
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {doctor.departmentName} · Reg #{doctor.registrationNumber}
                    </p>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                  >
                    <Link href={ROUTE_HELPERS.adminDoctorDetails(doctor.id)}>
                      Review Credentials
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </div>
        </section>

        <section
          aria-labelledby="recent-support-tickets-heading"
          className="flex flex-col rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/80 px-5 py-4">
            <div>
              <h2
                id="recent-support-tickets-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Recent Support Tickets
              </h2>
              <p className="text-xs text-muted-foreground">
                Contact form inquiries awaiting support follow-up
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
              <Link href={ADMIN_ROUTES.TICKETS}>
                <span>View All Tickets</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex-1 divide-y divide-border/70 p-2">
            {ticketsQuery.isPending ? (
              <p className="p-3 text-xs text-muted-foreground">
                Loading support tickets…
              </p>
            ) : ticketsQuery.isError ? (
              <p className="p-3 text-xs text-destructive">
                Unable to load support tickets.
              </p>
            ) : ticketsQuery.tickets.length === 0 ? (
              <p className="px-3 py-8 text-center text-xs text-muted-foreground">
                No support tickets require attention.
              </p>
            ) : (
              ticketsQuery.tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-col gap-2 rounded-xl px-3 py-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {ticket.ticketId}
                      </span>
                      <TicketStatusBadge status={ticket.status} />
                    </div>
                    <p className="truncate text-xs font-medium text-foreground">
                      {ticket.subject}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {ticket.name} · {formatDate(ticket.createdAt)}
                    </p>
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                  >
                    <Link href={ROUTE_HELPERS.adminTicketDetails(ticket.id)}>
                      Review
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Quick Management Actions */}
      <DashboardSection
        title="Quick Management Actions"
        description="Jump directly into core governance, monitoring, and support tools."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <QuickActionCard
            icon={BadgeCheck}
            title="Review Doctor Applications"
            description="Inspect protected medical licenses and grant verification badges."
            href={ADMIN_ROUTES.DOCTORS}
          />
          <QuickActionCard
            icon={Users}
            title="Manage Users"
            description="Audit registered users, assign roles, or suspend/reactivate accounts."
            href={ADMIN_ROUTES.USERS}
          />
          <QuickActionCard
            icon={Layers}
            title="Manage Departments"
            description="Create, edit, activate/deactivate, or organize medical specialties."
            href={ADMIN_ROUTES.DEPARTMENTS}
          />
          <QuickActionCard
            icon={CalendarDays}
            title="View Appointments"
            description="Monitor platform bookings across doctors, patients, and departments."
            href={ADMIN_ROUTES.BOOKINGS}
          />
          <QuickActionCard
            icon={ReceiptText}
            title="View Transactions"
            description="Inspect payment verification records, statuses, and receipts."
            href={ADMIN_ROUTES.TRANSACTIONS}
          />
          <QuickActionCard
            icon={LifeBuoy}
            title="Review Support Tickets"
            description="Process user inquiries received through CareSync Support."
            href={ADMIN_ROUTES.TICKETS}
          />
        </div>
      </DashboardSection>

      {/* Reuse Step 17 Department Creation Form Modal */}
      <DepartmentFormDialog
        open={addDepartmentOpen}
        department={null}
        onClose={() => setAddDepartmentOpen(false)}
      />
    </div>
  );
}
