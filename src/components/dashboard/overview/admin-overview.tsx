"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  Clock3,
  Globe,
  Layers,
  MessagesSquare,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { QuickActionCard } from "@/components/dashboard/shared/quick-action-card";
import { VerificationBadge } from "@/components/doctors/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES, PRIVATE_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { AccountStatusBadge } from "@/features/admin/components/shared/account-status-badge";
import { DoctorApplicationStatusBadge } from "@/features/admin/components/shared/doctor-application-status-badge";
import { RoleBadge } from "@/features/admin/components/shared/role-badge";
import { useAdminDepartments } from "@/features/admin/hooks/use-admin-departments";
import { useAdminDoctors } from "@/features/admin/hooks/use-admin-doctors";
import { useAdminUsers } from "@/features/admin/hooks/use-admin-users";
import { formatDate } from "@/utils/format";

const RECENT_LIST_LIMIT = 5;

export function AdminOverview() {
  const usersQuery = useAdminUsers({
    sort: "newest",
    page: 1,
    limit: RECENT_LIST_LIMIT,
  });

  const pendingDoctorsQuery = useAdminDoctors({
    tab: "pending",
    verification: "all",
    accountStatus: "all",
    sort: "newest",
    page: 1,
    limit: RECENT_LIST_LIMIT,
  });

  const departmentsQuery = useAdminDepartments({
    status: "all",
    sort: "name_asc",
  });

  const userSummary = usersQuery.summary;
  const doctorSummary = pendingDoctorsQuery.summary;
  const departmentSummary = departmentsQuery.summary;

  const totalUsersValue = usersQuery.isError
    ? "—"
    : (userSummary?.totalUsers ?? usersQuery.meta?.total ?? "—");

  const verifiedDoctorsValue = pendingDoctorsQuery.isError
    ? "—"
    : (doctorSummary?.verifiedDoctors ?? "—");

  const pendingApplicationsValue = pendingDoctorsQuery.isError
    ? "—"
    : (doctorSummary?.pendingApplications ??
      pendingDoctorsQuery.meta?.total ??
      "—");

  const activeDepartmentsValue = departmentsQuery.isError
    ? "—"
    : (departmentSummary?.activeDepartments ??
      departmentsQuery.departments.filter((d) => d.isActive !== false).length);

  const anyError =
    usersQuery.isError ||
    pendingDoctorsQuery.isError ||
    departmentsQuery.isError;

  const handleRetryAll = () => {
    if (usersQuery.isError) {
      void usersQuery.refetch();
    }
    if (pendingDoctorsQuery.isError) {
      void pendingDoctorsQuery.refetch();
    }
    if (departmentsQuery.isError) {
      void departmentsQuery.refetch();
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Platform Overview"
        description="Central administration workspace for CareSync governance, doctor credential review, user roles, and medical specialties."
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="rounded-full border-primary/30 bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary"
            >
              Administrator
            </Badge>
            {(usersQuery.isDemoPreview ||
              pendingDoctorsQuery.isDemoPreview ||
              departmentsQuery.isDemoPreview) ? (
              <Badge
                variant="outline"
                className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" className="gap-1.5">
              <Link href={`${ADMIN_ROUTES.DOCTORS}?tab=pending`}>
                <BadgeCheck className="size-4" aria-hidden="true" />
                <span>Review Applications</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href={PRIVATE_ROUTES.PROFILE}>
                <UserRound className="size-4" aria-hidden="true" />
                <span>My Profile</span>
              </Link>
            </Button>
          </div>
        }
      />

      {anyError ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <p>
            Some administrative summary feeds could not be reached right now.
            Verify your administrator connection and retry.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetryAll}
            className="shrink-0 bg-background"
          >
            <RefreshCw className="mr-1.5 size-3.5" aria-hidden="true" />
            Retry
          </Button>
        </div>
      ) : null}

      {/* Administrative Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={Users}
          label="Total Users"
          value={totalUsersValue}
          description={
            userSummary
              ? `${userSummary.suspendedCount} suspended · ${userSummary.operatorCount} doctors`
              : "Registered platform accounts"
          }
          href={ADMIN_ROUTES.USERS}
          isLoading={usersQuery.isPending}
        />
        <DashboardStatCard
          icon={ShieldCheck}
          label="Verified Doctors"
          value={verifiedDoctorsValue}
          description={
            doctorSummary
              ? `${doctorSummary.approvedDoctors} approved specialists`
              : "Active verified badge holders"
          }
          href={`${ADMIN_ROUTES.DOCTORS}?tab=approved&verification=verified`}
          isLoading={pendingDoctorsQuery.isPending}
        />
        <DashboardStatCard
          icon={Clock3}
          label="Pending Applications"
          value={pendingApplicationsValue}
          description="Awaiting credential verification"
          href={`${ADMIN_ROUTES.DOCTORS}?tab=pending`}
          isLoading={pendingDoctorsQuery.isPending}
        />
        <DashboardStatCard
          icon={Layers}
          label="Active Departments"
          value={activeDepartmentsValue}
          description={
            departmentSummary
              ? `${departmentSummary.totalDepartments} total specialties`
              : "Published specialty categories"
          }
          href={ADMIN_ROUTES.DEPARTMENTS}
          isLoading={departmentsQuery.isPending}
        />
      </div>

      {/* Active Administration Controls */}
      <DashboardSection
        title="Platform Management"
        description="Manage registered users, review doctor credentials, and organize medical departments."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <QuickActionCard
            icon={Users}
            title="Manage Users"
            description="Search accounts, change roles, inspect user profiles, or suspend/reactivate access."
            href={ADMIN_ROUTES.USERS}
          />
          <QuickActionCard
            icon={BadgeCheck}
            title="Doctor Verification"
            description="Review submitted medical registrations, preview uploaded credentials, and grant verified badges."
            href={ADMIN_ROUTES.DOCTORS}
          />
          <QuickActionCard
            icon={Layers}
            title="Medical Departments"
            description="Create, edit, activate/deactivate, or delete specialist care categories."
            href={ADMIN_ROUTES.DEPARTMENTS}
          />
          <QuickActionCard
            icon={Globe}
            title="Public Specialists Directory"
            description="Inspect how approved and verified doctors appear to patients on CareSync."
            href={PUBLIC_ROUTES.DOCTORS}
          />
        </div>
      </DashboardSection>

      {/* Recent Operational Queues */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Pending Doctor Applications */}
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
                Latest specialist onboarding requests awaiting review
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
              <div className="space-y-3 p-3 text-sm text-muted-foreground">
                Loading pending applications…
              </div>
            ) : pendingDoctorsQuery.doctors.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
                <Stethoscope
                  className="size-8 text-muted-foreground/60"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-foreground">
                  No pending doctor applications
                </p>
                <p className="text-xs text-muted-foreground">
                  All submitted doctor applications have been reviewed.
                </p>
              </div>
            ) : (
              pendingDoctorsQuery.doctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="flex flex-col gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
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
                      {doctor.departmentName} · Reg #{doctor.registrationNumber}{" "}
                      · Submitted {formatDate(doctor.submittedAt)}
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

        {/* Recent Users */}
        <section
          aria-labelledby="recent-users-heading"
          className="flex flex-col rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/80 px-5 py-4">
            <div>
              <h2
                id="recent-users-heading"
                className="font-heading text-base font-semibold text-foreground"
              >
                Recent Registered Users
              </h2>
              <p className="text-xs text-muted-foreground">
                Newest CareSync accounts and current permission status
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1 text-xs">
              <Link href={ADMIN_ROUTES.USERS}>
                <span>All Users</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex-1 divide-y divide-border/70 p-2">
            {usersQuery.isPending ? (
              <div className="space-y-3 p-3 text-sm text-muted-foreground">
                Loading registered users…
              </div>
            ) : usersQuery.users.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
                <Users
                  className="size-8 text-muted-foreground/60"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-foreground">
                  No users found
                </p>
                <p className="text-xs text-muted-foreground">
                  Registered accounts will appear here once created.
                </p>
              </div>
            ) : (
              usersQuery.users.map((account) => (
                <div
                  key={account.id}
                  className="flex flex-col gap-2 rounded-xl px-3 py-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {account.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {account.email} · Joined {formatDate(account.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RoleBadge role={account.role} compact />
                    <AccountStatusBadge status={account.accountStatus} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Upcoming Administration Modules (Step 18) */}
      <DashboardSection
        title="Scheduled Administration Modules"
        description="Financial auditing, platform appointment monitoring, and support ticket resolution are scheduled next."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <QuickActionCard
            icon={CalendarDays}
            title="Appointment Monitoring"
            description="Monitor consultation lifecycle across clinics and online sessions."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={ReceiptText}
            title="Transaction Auditing"
            description="Review payment settlements, refunds, and platform revenue reports."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={MessagesSquare}
            title="Support Tickets"
            description="Respond to patient and doctor support submissions from /contact."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={Building2}
            title="Clinics & Departments Public View"
            description="Preview published department cards and affiliated clinic profiles."
            href={PUBLIC_ROUTES.CLINICS}
          />
        </div>
      </DashboardSection>
    </div>
  );
}
