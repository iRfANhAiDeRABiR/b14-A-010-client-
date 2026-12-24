"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ChartNoAxesCombined,
  Headphones,
  ShieldCheck,
  Stethoscope,
  UserRound,
  UsersRound,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import {
  DashboardError,
  VerificationStatusBadge,
} from "@/components/dashboard/shared/dashboard-shared";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { QuickActionCard } from "@/components/dashboard/shared/quick-action-card";
import { Button } from "@/components/ui/button";
import {
  OPERATOR_ROUTES,
  PRIVATE_ROUTES,
  ROUTE_HELPERS,
} from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ApplicationStatus } from "@/features/operator/components/application-status";
import { useOperatorProfile } from "@/features/operator/hooks/use-operator-profile";
import { resolveOperatorDisplayStatus } from "@/features/operator/types/operator.types";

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
        description="Manage your CareSync verification credentials, professional profile, and clinical workspace."
        badge={<VerificationStatusBadge status={displayStatus} />}
        actions={
          <Button asChild size="sm" className="gap-1.5">
            <Link href={OPERATOR_ROUTES.PROFILE}>
              <Stethoscope className="size-4" aria-hidden="true" />
              <span>
                {displayStatus === "Not Submitted"
                  ? "Complete Verification"
                  : "Professional Profile"}
              </span>
            </Link>
          </Button>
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

      {/* Honest Structural Metrics */}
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
          value="—"
          description="Enabled in Schedule module"
        />
        <DashboardStatCard
          icon={UsersRound}
          label="Today's Patient Queue"
          value="—"
          description="Enabled in Queue module"
        />
        <DashboardStatCard
          icon={ChartNoAxesCombined}
          label="Consultation Earnings"
          value="—"
          description="Enabled in Analytics module"
        />
      </div>

      {/* Onboarding & Workspace Quick Actions */}
      <DashboardSection
        title="Available Workspace Actions"
        description="Complete verification, manage your account profile, or reach CareSync provider support."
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      {/* Upcoming Doctor Modules */}
      <DashboardSection
        title="Upcoming Clinical Operations"
        description="Doctor scheduling, patient queue, and earnings analytics will unlock after verification and module rollout."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <QuickActionCard
            icon={CalendarClock}
            title="Manage Schedule"
            description="Publish recurring and date-specific online or in-person consultation slots."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={UsersRound}
            title="Patient Queue"
            description="Review patient bookings, manage attendance, and issue digital prescriptions."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={ChartNoAxesCombined}
            title="Analytics & Earnings"
            description="Track completed consultations, revenue trends, and patient ratings."
            disabled
            disabledBadge="Coming Soon"
          />
        </div>
      </DashboardSection>
    </div>
  );
}
