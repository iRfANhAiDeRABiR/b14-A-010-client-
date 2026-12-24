"use client";

import { CalendarDays, Mail, ShieldCheck } from "lucide-react";

import { VerificationStatusBadge } from "@/components/dashboard/shared/dashboard-shared";
import { RoleBadge } from "@/components/layout/navbar/role-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { AvatarUploader } from "@/features/profile/components/avatar-uploader";
import type { UserProfile } from "@/features/profile/types/profile.types";
import type { OperatorVerificationDisplayStatus } from "@/types/dashboard";
import { formatDate } from "@/utils";

export interface ProfileSummaryProps {
  profile: UserProfile;
}

function mapVerificationStatus(
  profile: UserProfile
): OperatorVerificationDisplayStatus | null {
  if (profile.role !== "operator") {
    return null;
  }

  if (profile.accountStatus === "suspended") {
    return "Suspended";
  }

  switch (profile.verificationStatus) {
    case "Verified":
      return "Verified";
    case "Approved":
      return "Approved";
    case "Rejected":
      return "Rejected";
    case "Pending":
      return "Pending";
    case "Suspended":
      return "Suspended";
    default:
      return "Not Submitted";
  }
}

export function ProfileSummary({ profile }: ProfileSummaryProps) {
  const joinedDate = profile.createdAt ? formatDate(profile.createdAt) : null;
  const operatorVerification = mapVerificationStatus(profile);

  return (
    <aside
      aria-label="Profile overview"
      className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-2xs"
    >
      <AvatarUploader
        currentImage={profile.profileImage}
        userName={profile.name}
      />

      <div className="space-y-2 border-t border-border/70 pt-5 text-center">
        <h2 className="font-heading text-lg font-bold tracking-tight text-foreground">
          {profile.name}
        </h2>

        <p className="flex items-center justify-center gap-1.5 break-all text-xs text-muted-foreground">
          <Mail className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>{profile.email}</span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <RoleBadge role={profile.role} />

          {profile.accountStatus === "suspended" ? (
            <StatusBadge status="Suspended" />
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-success-border bg-success-subtle px-2.5 py-0.5 text-xs font-medium text-success">
              <ShieldCheck className="size-3" aria-hidden="true" />
              <span>Active</span>
            </span>
          )}
        </div>

        {operatorVerification ? (
          <div className="pt-1">
            <VerificationStatusBadge status={operatorVerification} />
          </div>
        ) : null}
      </div>

      {joinedDate && joinedDate !== "—" ? (
        <div className="flex items-center justify-center gap-1.5 border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
          <span>Member since {joinedDate}</span>
        </div>
      ) : null}
    </aside>
  );
}
