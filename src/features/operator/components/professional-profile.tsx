"use client";

import * as React from "react";
import { Building2, FileCheck2, GraduationCap, Stethoscope } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import {
  DashboardError,
  VerificationStatusBadge,
} from "@/components/dashboard/shared/dashboard-shared";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ApplicationStatus } from "@/features/operator/components/application-status";
import { DoctorApplicationForm } from "@/features/operator/components/doctor-application-form";
import { useOperatorProfile } from "@/features/operator/hooks/use-operator-profile";
import { resolveOperatorDisplayStatus } from "@/features/operator/types/operator.types";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";

function ProfessionalProfileSkeleton() {
  return (
    <div
      aria-label="Loading professional profile"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="space-y-2 border-b border-border pb-5">
        <Skeleton className="h-8 w-60" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-32 w-full rounded-2xl" />
      <Skeleton className="h-80 w-full rounded-2xl" />
    </div>
  );
}

function SubmittedProfileSummary({
  profile,
}: {
  profile: OperatorProfileRecord;
}) {
  return (
    <DashboardSection
      title="Submitted Professional Profile"
      description="Details currently on file for CareSync verification and specialist directory presentation."
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
            <Stethoscope className="size-4 text-primary" aria-hidden="true" />
            <span>Clinical Identity</span>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Title</dt>
              <dd className="font-medium text-foreground">
                {profile.professionalTitle || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Department</dt>
              <dd className="font-medium text-foreground">
                {profile.departmentName || profile.departmentId || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Specialization</dt>
              <dd className="font-medium text-foreground">
                {profile.specialization || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Experience</dt>
              <dd className="font-medium text-foreground">
                {profile.experience} years
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">
                Registration Number
              </dt>
              <dd className="font-medium text-foreground">
                {profile.registrationNumber || "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
            <Building2 className="size-4 text-primary" aria-hidden="true" />
            <span>Practice &amp; Consultation</span>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Affiliated Clinic</dt>
              <dd className="font-medium text-foreground">
                {profile.clinicName || profile.clinicAddress || "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">City</dt>
              <dd className="font-medium text-foreground">
                {profile.city || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Consultation Fee</dt>
              <dd className="font-medium text-foreground">
                ৳{profile.consultationFee.toLocaleString("en-US")}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Modes</dt>
              <dd className="mt-1 flex flex-wrap gap-1.5">
                {profile.consultationModes.map((mode) => (
                  <Badge key={mode} variant="outline" className="text-xs">
                    {mode}
                  </Badge>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
            <GraduationCap className="size-4 text-primary" aria-hidden="true" />
            <span>Qualifications</span>
          </div>
          {profile.qualifications.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {profile.qualifications.map((item, idx) => (
                <li key={idx} className="text-foreground">
                  <span className="font-semibold">{item.degree}</span>
                  {item.specialization ? ` (${item.specialization})` : ""} —{" "}
                  {item.institution}, {item.year}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">
              No qualifications recorded.
            </p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
            <FileCheck2 className="size-4 text-primary" aria-hidden="true" />
            <span>Verification Credentials ({profile.documents.length})</span>
          </div>
          {profile.documents.length > 0 ? (
            <ul className="space-y-1.5 text-sm">
              {profile.documents.map((doc) => (
                <li key={doc.id} className="truncate text-foreground">
                  {doc.fileName}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">
              Verification files are stored privately for administrator review.
            </p>
          )}
        </div>
      </div>

      {profile.biography ? (
        <div className="mt-5 rounded-xl border border-border bg-muted/15 p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase">
            Professional Biography
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-foreground">
            {profile.biography}
          </p>
        </div>
      ) : null}
    </DashboardSection>
  );
}

export function ProfessionalProfile() {
  const { user } = useAuth();
  const { operatorProfile, isPending, isError, refetch } = useOperatorProfile();
  const [isEditingRejected, setIsEditingRejected] = React.useState(false);

  if (isPending) {
    return <ProfessionalProfileSkeleton />;
  }

  if (isError || !operatorProfile) {
    return (
      <DashboardError
        title="Unable to load professional profile"
        message="We couldn't connect to the doctor onboarding service right now. Please try again."
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  const displayStatus = resolveOperatorDisplayStatus({
    accountStatus: user?.accountStatus,
    applicationStatus: operatorProfile.applicationStatus,
    isVerified: operatorProfile.isVerified,
  });

  const isSuspended = displayStatus === "Suspended";
  const showApplicationForm =
    !isSuspended &&
    (operatorProfile.applicationStatus === "not_submitted" ||
      (operatorProfile.applicationStatus === "rejected" && isEditingRejected));

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Professional Profile & Verification"
        description="Submit your medical credentials and practice details to become a verified CareSync specialist."
        badge={<VerificationStatusBadge status={displayStatus} />}
      />

      <ApplicationStatus
        accountStatus={user?.accountStatus}
        applicationStatus={operatorProfile.applicationStatus}
        isVerified={operatorProfile.isVerified}
        rejectionReason={operatorProfile.rejectionReason}
        submittedAt={operatorProfile.submittedAt}
        reviewedAt={operatorProfile.reviewedAt}
        isEditing={isEditingRejected}
        onStartEdit={() => setIsEditingRejected(true)}
      />

      {showApplicationForm ? (
        <DoctorApplicationForm
          initialProfile={operatorProfile}
          isResubmission={operatorProfile.applicationStatus === "rejected"}
          onSubmitted={() => setIsEditingRejected(false)}
          onCancelResubmission={() => setIsEditingRejected(false)}
        />
      ) : operatorProfile.applicationStatus !== "not_submitted" ? (
        <SubmittedProfileSummary profile={operatorProfile} />
      ) : null}
    </div>
  );
}
