"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CalendarPlus,
  ChartNoAxesCombined,
  Headphones,
  Hospital,
  ShieldCheck,
  Stethoscope,
  UserRound,
  UsersRound,
  Video,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import {
  DashboardEmptyState,
  DashboardError,
  VerificationStatusBadge,
} from "@/components/dashboard/shared/dashboard-shared";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { QuickActionCard } from "@/components/dashboard/shared/quick-action-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  OPERATOR_ROUTES,
  PRIVATE_ROUTES,
  ROUTE_HELPERS,
} from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { AttendanceBadge } from "@/features/consultations/components/attendance-badge";
import {
  useOperatorAppointments,
  useOperatorQueueSummary,
} from "@/features/consultations/hooks/use-operator-appointments";
import { AppointmentStatusChart } from "@/features/analytics/components/appointment-status-chart";
import { RecentFeedback } from "@/features/analytics/components/recent-feedback";
import { RevenueOverviewChart } from "@/features/analytics/components/revenue-overview-chart";
import { useOperatorAnalytics } from "@/features/analytics/hooks/use-operator-analytics";
import {
  resolveAnalyticsReportingPeriod,
  toAnalyticsQueryFilters,
} from "@/features/analytics/utils/analytics-period.utils";
import { ApplicationStatus } from "@/features/operator/components/application-status";
import { useOperatorProfile } from "@/features/operator/hooks/use-operator-profile";
import { resolveOperatorDisplayStatus } from "@/features/operator/types/operator.types";
import { SlotStatusBadge } from "@/features/schedule/components/slot-status-badge";
import { useOperatorScheduleStats } from "@/features/schedule/hooks/use-operator-schedule-stats";
import { useOperatorSlots } from "@/features/schedule/hooks/use-operator-slots";
import {
  addDaysToDateString,
  extractDhakaHHmm,
  formatDhakaShortDate,
  formatHHmmRange12h,
  getDhakaTodayDateString,
  getSlotDateInDhaka,
} from "@/features/schedule/utils/schedule-date.utils";
import { resolveOperatorScheduleEligibility } from "@/features/schedule/utils/slot-validation";
import { formatCurrency } from "@/utils";

function formatDoctorGreetingName(rawName: string | undefined): string {
  const cleaned = rawName?.trim();
  if (!cleaned) {
    return "Doctor";
  }
  if (/^dr\.?\s/i.test(cleaned)) {
    return cleaned;
  }
  return `Dr. ${cleaned}`;
}

export function OperatorOverview() {
  const { user } = useAuth();
  const { operatorProfile, isPending, isError, refetch } = useOperatorProfile();

  const todayStr = getDhakaTodayDateString();
  const weekAheadStr = addDaysToDateString(todayStr, 7);

  const eligibility = React.useMemo(
    () =>
      resolveOperatorScheduleEligibility({
        user,
        profile: operatorProfile,
      }),
    [operatorProfile, user]
  );

  const { summary: scheduleStats, isPending: isStatsLoading } =
    useOperatorScheduleStats({
      dateFrom: todayStr,
      dateTo: weekAheadStr,
      enabled: !isPending,
    });

  const { slots: upcomingSlots } = useOperatorSlots({
    params: {
      dateFrom: todayStr,
      dateTo: weekAheadStr,
      sort: "earliest",
      page: 1,
      limit: 12,
    },
    enabled: !isPending,
    enablePolling: false,
  });

  const { summary: queueSummary, isPending: isQueueStatsLoading } =
    useOperatorQueueSummary(todayStr, {
      enabled: !isPending && eligibility.canManageSlots,
      enablePolling: false,
    });

  const { appointments: todayQueueItems } = useOperatorAppointments(
    {
      date: todayStr,
      page: 1,
      limit: 5,
    },
    {
      enabled: !isPending && eligibility.canManageSlots,
      enablePolling: false,
    }
  );

  const overviewAnalyticsPeriod = React.useMemo(
    () => resolveAnalyticsReportingPeriod({ preset: "last6months" }),
    []
  );
  const overviewAnalyticsFilters = React.useMemo(
    () => toAnalyticsQueryFilters(overviewAnalyticsPeriod),
    [overviewAnalyticsPeriod]
  );

  const { analytics: operatorAnalytics, isPending: isAnalyticsLoading } =
    useOperatorAnalytics({
      filters: overviewAnalyticsFilters,
      enabled: !isPending && eligibility.canManageSlots,
    });

  const nextQueueConsultation =
    todayQueueItems.find(
      (item) => item.consultationProgress === "In-Progress"
    ) ??
    todayQueueItems.find(
      (item) =>
        item.appointmentStatus === "Confirmed" &&
        item.consultationProgress === "Pending" &&
        item.attendance !== "Absent"
    ) ??
    null;

  const todayPreviewSlots = upcomingSlots.filter(
    (slot) => getSlotDateInDhaka(slot.startAt) === todayStr
  );

  const doctorHeadingName = formatDoctorGreetingName(user?.name);
  const displayStatus = resolveOperatorDisplayStatus({
    accountStatus: user?.accountStatus,
    applicationStatus: operatorProfile?.applicationStatus,
    isVerified: operatorProfile?.isVerified,
  });

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={`Welcome back, ${doctorHeadingName}`}
        description="Manage your CareSync verification credentials, consultation schedule, and clinical workspace."
        badge={<VerificationStatusBadge status={displayStatus} />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {eligibility.canManageSlots ? (
              <>
                <Button asChild size="sm" variant="outline" className="gap-1.5">
                  <Link href={`${OPERATOR_ROUTES.SLOTS}?action=create`}>
                    <CalendarPlus className="size-4" aria-hidden="true" />
                    <span>Create New Slot</span>
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="gap-1.5">
                  <Link href={OPERATOR_ROUTES.QUEUE}>
                    <UsersRound className="size-4" aria-hidden="true" />
                    <span>Open Patient Queue</span>
                  </Link>
                </Button>
              </>
            ) : null}

            <Button asChild size="sm" className="gap-1.5">
              <Link
                href={
                  eligibility.canManageSlots
                    ? OPERATOR_ROUTES.SLOTS
                    : OPERATOR_ROUTES.PROFILE
                }
              >
                {eligibility.canManageSlots ? (
                  <>
                    <CalendarClock className="size-4" aria-hidden="true" />
                    <span>Manage Schedule</span>
                  </>
                ) : (
                  <>
                    <Stethoscope className="size-4" aria-hidden="true" />
                    <span>
                      {displayStatus === "Not Submitted"
                        ? "Complete Verification"
                        : "Professional Profile"}
                    </span>
                  </>
                )}
              </Link>
            </Button>
          </div>
        }
      />

      {isError ? (
        <DashboardError
          title="Unable to check verification status"
          message="We couldn't connect to the doctor onboarding service right now. Please retry."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : (
        <ApplicationStatus
          accountStatus={user?.accountStatus}
          applicationStatus={
            operatorProfile?.applicationStatus ?? "not_submitted"
          }
          isVerified={operatorProfile?.isVerified ?? false}
          rejectionReason={operatorProfile?.rejectionReason}
          submittedAt={operatorProfile?.submittedAt}
          reviewedAt={operatorProfile?.reviewedAt}
        />
      )}

      {/* Schedule & Structural Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={ShieldCheck}
          label="Verification Status"
          value={displayStatus}
          description="Open professional verification"
          href={OPERATOR_ROUTES.PROFILE}
          isLoading={isPending}
        />
        <DashboardStatCard
          icon={CalendarClock}
          label="Active Schedule Slots"
          value={isStatsLoading ? "—" : (scheduleStats?.availableSlots ?? 0)}
          description={
            scheduleStats
              ? `${scheduleStats.todaySlots} scheduled today · Open calendar`
              : "Manage consultation hours"
          }
          href={OPERATOR_ROUTES.SLOTS}
          isLoading={isStatsLoading && !scheduleStats}
        />
        <DashboardStatCard
          icon={UsersRound}
          label="Today's Patient Queue"
          value={
            eligibility.canManageSlots
              ? isQueueStatsLoading && !queueSummary
                ? "—"
                : (queueSummary?.scheduledCount ?? 0)
              : "—"
          }
          description={
            eligibility.canManageSlots && queueSummary
              ? `${queueSummary.presentCount} present · ${queueSummary.completedCount} completed`
              : "Manage consultations & prescriptions"
          }
          href={OPERATOR_ROUTES.QUEUE}
          isLoading={
            eligibility.canManageSlots && isQueueStatsLoading && !queueSummary
          }
        />
        <DashboardStatCard
          icon={ChartNoAxesCombined}
          label="Verified Revenue"
          value={
            eligibility.canManageSlots
              ? isAnalyticsLoading && !operatorAnalytics
                ? "—"
                : formatCurrency(operatorAnalytics?.summary.totalRevenue ?? 0, {
                    currency: operatorAnalytics?.summary.currency || "BDT",
                  })
              : "—"
          }
          description={
            eligibility.canManageSlots && operatorAnalytics
              ? operatorAnalytics.summary.averageRating !== null &&
                operatorAnalytics.summary.totalReviews > 0
                ? `Avg Rating ${operatorAnalytics.summary.averageRating.toFixed(1)}/5 · Open analytics`
                : `${operatorAnalytics.summary.paidTransactions} verified payments`
              : "Open Analytics & Earnings"
          }
          href={eligibility.canManageSlots ? OPERATOR_ROUTES.ANALYTICS : undefined}
          isLoading={
            eligibility.canManageSlots && isAnalyticsLoading && !operatorAnalytics
          }
        />
      </div>

      {/* Today's Patient Queue Preview */}
      {eligibility.canManageSlots ? (
        <DashboardSection
          title="Today's Patients"
          description="Track scheduled patients, mark attendance, and open active consultation workspaces."
          action={
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href={OPERATOR_ROUTES.QUEUE}>
                <span>View Full Queue</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          }
        >
          {todayQueueItems.length === 0 ? (
            <DashboardEmptyState
              icon={UsersRound}
              title="No patients scheduled today"
              description="Confirmed patient appointments for today will appear chronologically in your queue."
              action={
                <Button asChild size="sm" variant="outline">
                  <Link href={OPERATOR_ROUTES.QUEUE}>Open Patient Queue</Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              {nextQueueConsultation ? (
                <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-accent/35 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
                      {nextQueueConsultation.consultationProgress ===
                      "In-Progress"
                        ? "Active Consultation"
                        : "Next Consultation"}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-base font-bold text-foreground">
                        {nextQueueConsultation.patient.name}
                      </span>
                      <StatusBadge
                        status={nextQueueConsultation.consultationProgress}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatHHmmRange12h(
                        extractDhakaHHmm(nextQueueConsultation.startAt),
                        extractDhakaHHmm(nextQueueConsultation.endAt)
                      )}{" "}
                      · {nextQueueConsultation.consultationMode} · Ref{" "}
                      {nextQueueConsultation.appointmentReference}
                    </p>
                  </div>

                  <Button asChild size="sm" className="shrink-0 gap-1.5">
                    <Link
                      href={ROUTE_HELPERS.operatorConsultation(
                        nextQueueConsultation.id
                      )}
                    >
                      <span>Open Consultation</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ) : null}

              <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                {todayQueueItems.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2.5 p-4 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-sm font-semibold text-foreground">
                          {item.patient.name}
                        </span>
                        <AttendanceBadge attendance={item.attendance} />
                        <StatusBadge status={item.consultationProgress} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatHHmmRange12h(
                          extractDhakaHHmm(item.startAt),
                          extractDhakaHHmm(item.endAt)
                        )}{" "}
                        · {item.consultationMode} · Ref{" "}
                        <span className="font-mono">
                          {item.appointmentReference}
                        </span>
                      </p>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="shrink-0 gap-1 text-xs"
                    >
                      <Link
                        href={ROUTE_HELPERS.operatorConsultation(item.id)}
                      >
                        <span>Open</span>
                        <ArrowRight className="size-3" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DashboardSection>
      ) : null}

      {/* Today's & Upcoming Schedule Preview */}
      <DashboardSection
        title={
          todayPreviewSlots.length > 0
            ? "Today's Schedule"
            : "Upcoming Consultation Slots"
        }
        description={
          todayPreviewSlots.length > 0
            ? "Consultations scheduled for today (Asia/Dhaka)."
            : "Next 7 days of published availability and confirmed bookings."
        }
        action={
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={OPERATOR_ROUTES.SLOTS}>
              <span>Open Full Calendar</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        }
      >
        {(todayPreviewSlots.length > 0
          ? todayPreviewSlots
          : upcomingSlots
        ).length === 0 ? (
          <DashboardEmptyState
            icon={CalendarClock}
            title="No upcoming consultation slots"
            description={
              eligibility.canManageSlots
                ? "Create your first consultation slot so patients can discover and book available times."
                : "Complete verification approval to publish consultation slots on your schedule."
            }
            action={
              <Button asChild size="sm" variant="outline">
                <Link
                  href={
                    eligibility.canManageSlots
                      ? `${OPERATOR_ROUTES.SLOTS}?action=create`
                      : OPERATOR_ROUTES.SLOTS
                  }
                >
                  {eligibility.canManageSlots
                    ? "Create Consultation Slot"
                    : "Inspect Schedule"}
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {(todayPreviewSlots.length > 0
              ? todayPreviewSlots
              : upcomingSlots
            )
              .slice(0, 4)
              .map((slot) => {
                const dateStr = getSlotDateInDhaka(slot.startAt);
                const startHHmm = extractDhakaHHmm(slot.startAt);
                const endHHmm = extractDhakaHHmm(slot.endAt);

                return (
                  <div
                    key={slot.id}
                    className="flex flex-col gap-2 p-4 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-sm font-semibold text-foreground">
                          {formatHHmmRange12h(startHHmm, endHHmm)}
                        </span>
                        <SlotStatusBadge status={slot.status} />
                      </div>
                      <p className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                        {dateStr ? (
                          <span>{formatDhakaShortDate(dateStr)}</span>
                        ) : null}
                        <span className="inline-flex items-center gap-1">
                          {slot.consultationMode === "Online" ? (
                            <Video
                              className="size-3 text-primary"
                              aria-hidden="true"
                            />
                          ) : (
                            <Hospital
                              className="size-3 text-primary"
                              aria-hidden="true"
                            />
                          )}
                          {slot.consultationMode}
                        </span>
                      </p>
                    </div>

                    <span className="font-heading text-sm font-bold text-foreground tabular-nums">
                      {formatCurrency(slot.consultationFee)}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </DashboardSection>

      {/* Analytics Overview & Recent Feedback Summary */}
      {eligibility.canManageSlots && operatorAnalytics ? (
        <DashboardSection
          title="Revenue & Consultation Performance"
          description="Last 6 months verified consultation revenue, status breakdown, and recent patient feedback."
          action={
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href={OPERATOR_ROUTES.ANALYTICS}>
                <span>View Full Analytics</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          }
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <RevenueOverviewChart
                  data={operatorAnalytics.monthlyRevenue}
                  totalRevenue={operatorAnalytics.summary.totalRevenue}
                  currency={operatorAnalytics.summary.currency || "BDT"}
                  groupByLabel="6 Months"
                  periodLabel="Last 6 Months"
                  compact
                />
              </div>
              <div className="min-w-0 lg:col-span-5">
                <AppointmentStatusChart
                  data={operatorAnalytics.appointmentStatusDistribution}
                  compact
                />
              </div>
            </div>

            <RecentFeedback feedback={operatorAnalytics.recentFeedback} />
          </div>
        </DashboardSection>
      ) : null}

      {/* Onboarding & Workspace Quick Actions */}
      <DashboardSection
        title="Available Workspace Actions"
        description="Manage your schedule, update credentials, or contact CareSync support."
        action={
          displayStatus === "Not Submitted" || displayStatus === "Rejected" ? (
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href={OPERATOR_ROUTES.PROFILE}>
                <span>
                  {displayStatus === "Rejected"
                    ? "Update & Resubmit"
                    : "Start Onboarding"}
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          ) : null
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <QuickActionCard
            icon={UsersRound}
            title="My Patients Queue"
            description="Review scheduled appointments, mark attendance, manage consultation progress, and issue prescriptions."
            href={OPERATOR_ROUTES.QUEUE}
          />
          <QuickActionCard
            icon={CalendarClock}
            title="Manage Schedule"
            description="Create, edit, or remove consultation hours across monthly, weekly, daily, and list calendars."
            href={OPERATOR_ROUTES.SLOTS}
          />
          <QuickActionCard
            icon={ChartNoAxesCombined}
            title="Analytics & Earnings"
            description="Explore verified monthly revenue, appointment volumes, patient ratings, and CSV reports."
            href={OPERATOR_ROUTES.ANALYTICS}
          />
          <QuickActionCard
            icon={Stethoscope}
            title="Professional Profile & Credentials"
            description="Submit qualifications, consultation fees, clinic affiliation, and protected medical licenses."
            href={OPERATOR_ROUTES.PROFILE}
          />
          <QuickActionCard
            icon={UserRound}
            title="My Profile & Photo"
            description="Manage your public display name, contact phone, bio, and profile portrait."
            href={PRIVATE_ROUTES.PROFILE}
          />
          <QuickActionCard
            icon={Headphones}
            title="Provider Verification Support"
            description="Need help with BMDC verification or clinic affiliation? Contact CareSync Support."
            href={ROUTE_HELPERS.contactWithSubject("doctor-registration")}
          />
        </div>
      </DashboardSection>

      {/* All Operator Workspace Capabilities Complete */}
    </div>
  );
}
