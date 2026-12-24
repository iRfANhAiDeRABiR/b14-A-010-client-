"use client";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountInformation } from "@/features/profile/components/account-information";
import { PersonalInfoForm } from "@/features/profile/components/personal-info-form";
import { ProfileSummary } from "@/features/profile/components/profile-summary";
import { useProfile } from "@/features/profile/hooks/use-profile";

function ProfilePageSkeleton() {
  return (
    <div
      aria-label="Loading profile details"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="space-y-2 border-b border-border pb-5">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(280px,1fr)_minmax(0,2fr)]">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
          <Skeleton className="mx-auto size-28 rounded-full" />
          <Skeleton className="mx-auto h-5 w-40" />
          <Skeleton className="mx-auto h-4 w-48" />
          <Skeleton className="mx-auto h-6 w-28 rounded-full" />
        </div>

        <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
          <Skeleton className="h-6 w-48" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-11 w-full rounded-lg" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ProfileView() {
  const { profile, isPending, isError, refetch } = useProfile();

  if (isPending) {
    return <ProfilePageSkeleton />;
  }

  if (!profile) {
    return (
      <DashboardError
        title="Unable to load your profile"
        message="We couldn't load your profile details right now. Please try again."
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My Profile"
        description="Manage your personal information, profile photo, and account details."
      />

      {isError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-border bg-warning-subtle/60 px-4 py-3 text-xs font-medium text-warning"
        >
          <span>
            Showing basic account session info because the profile service could
            not be reached.
          </span>
          <button
            type="button"
            onClick={() => {
              void refetch();
            }}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(280px,1fr)_minmax(0,2fr)] lg:items-start">
        <ProfileSummary profile={profile} />
        <div className="min-w-0 space-y-6">
          <PersonalInfoForm profile={profile} />
          <AccountInformation profile={profile} />
        </div>
      </div>
    </div>
  );
}
