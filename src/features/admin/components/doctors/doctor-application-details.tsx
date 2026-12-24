"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  Building2,
  CheckCircle2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldOff,
  Stethoscope,
  XCircle,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { VerificationBadge } from "@/components/doctors/verification-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_ROUTES } from "@/constants/routes";
import { ApproveDoctorDialog } from "@/features/admin/components/doctors/approve-doctor-dialog";
import { DoctorCredentialViewer } from "@/features/admin/components/doctors/doctor-credential-viewer";
import { RejectDoctorDialog } from "@/features/admin/components/doctors/reject-doctor-dialog";
import { VerifyDoctorDialog } from "@/features/admin/components/doctors/verify-doctor-dialog";
import { AccountStatusBadge } from "@/features/admin/components/shared/account-status-badge";
import { DoctorApplicationStatusBadge } from "@/features/admin/components/shared/doctor-application-status-badge";
import { ReactivateUserDialog } from "@/features/admin/components/users/reactivate-user-dialog";
import { SuspendUserDialog } from "@/features/admin/components/users/suspend-user-dialog";
import { useAdminDoctorDetails } from "@/features/admin/hooks/use-admin-doctors";
import type {
  AdminDoctorItem,
  AdminUser,
  DoctorReviewDetails,
} from "@/features/admin/types/admin.types";
import { formatCurrency, formatDate } from "@/utils/format";

export interface DoctorApplicationDetailsProps {
  doctorId: string;
}

function getInitials(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function toUserTarget(doctor: DoctorReviewDetails): AdminUser {
  return {
    id: doctor.userId,
    name: doctor.name,
    email: doctor.email,
    profileImage: doctor.profileImage,
    role: "operator",
    accountStatus: doctor.accountStatus,
    createdAt: doctor.submittedAt,
  };
}

export function DoctorApplicationDetails({
  doctorId,
}: DoctorApplicationDetailsProps) {
  const detailsQuery = useAdminDoctorDetails(doctorId);
  const doctor = detailsQuery.doctor;

  const [approveOpen, setApproveOpen] = React.useState(false);
  const [rejectOpen, setRejectOpen] = React.useState(false);
  const [verifyOpen, setVerifyOpen] = React.useState(false);
  const [suspendTarget, setSuspendTarget] = React.useState<AdminUser | null>(
    null
  );
  const [reactivateTarget, setReactivateTarget] =
    React.useState<AdminUser | null>(null);

  if (detailsQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (detailsQuery.isError || !doctor) {
    return (
      <DashboardError
        title="Unable to load specialist application"
        message={
          detailsQuery.error?.message ||
          "This doctor application record could not be retrieved."
        }
        onRetry={() => void detailsQuery.refetch()}
        homeHref={ADMIN_ROUTES.DOCTORS}
        homeLabel="Back to Verification Queue"
      />
    );
  }

  const doctorItemSummary: AdminDoctorItem = {
    id: doctor.id,
    userId: doctor.userId,
    name: doctor.name,
    email: doctor.email,
    profileImage: doctor.profileImage,
    professionalTitle: doctor.professionalTitle,
    departmentId: doctor.departmentId,
    departmentName: doctor.departmentName,
    registrationNumber: doctor.registrationNumber,
    experience: doctor.experience,
    applicationStatus: doctor.applicationStatus,
    isVerified: doctor.isVerified,
    accountStatus: doctor.accountStatus,
    submittedAt: doctor.submittedAt,
    reviewedAt: doctor.reviewedAt,
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Doctor Application Review"
        description="Inspect specialist qualifications, license documents, clinic affiliation, and verification status."
        badge={
          doctor.isDemoPreview ? (
            <Badge
              variant="outline"
              className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              Development Preview Data
            </Badge>
          ) : undefined
        }
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href={ADMIN_ROUTES.DOCTORS}>
              <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
              Back to Queue
            </Link>
          </Button>
        }
      />

      {/* Resubmission / Rejection / Suspension Banners */}
      {doctor.resubmittedAt || doctor.previousDecision ? (
        <Alert>
          <ShieldAlert className="size-4" aria-hidden="true" />
          <AlertTitle>Resubmitted Application</AlertTitle>
          <AlertDescription>
            {doctor.previousDecision
              ? `Previous review note: ${doctor.previousDecision}`
              : `Resubmitted on ${formatDate(doctor.resubmittedAt)}.`}
          </AlertDescription>
        </Alert>
      ) : null}

      {doctor.applicationStatus === "rejected" && doctor.rejectionReason ? (
        <Alert variant="destructive">
          <XCircle className="size-4" aria-hidden="true" />
          <AlertTitle>Application Marked Rejected</AlertTitle>
          <AlertDescription>{doctor.rejectionReason}</AlertDescription>
        </Alert>
      ) : null}

      {doctor.accountStatus === "suspended" && doctor.suspensionReason ? (
        <Alert variant="destructive">
          <Ban className="size-4" aria-hidden="true" />
          <AlertTitle>Specialist Account Suspended</AlertTitle>
          <AlertDescription>{doctor.suspensionReason}</AlertDescription>
        </Alert>
      ) : null}

      {/* Top Identity Summary */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar className="size-16 border border-border">
              {doctor.profileImage ? (
                <AvatarImage src={doctor.profileImage} alt={doctor.name} />
              ) : null}
              <AvatarFallback className="bg-primary/10 text-base font-semibold text-primary">
                {getInitials(doctor.name)}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-xl font-bold text-foreground">
                  {doctor.name}
                </h2>
                <VerificationBadge
                  isVerified={doctor.isVerified}
                  variant="inline"
                />
              </div>
              <p className="text-sm font-medium text-primary">
                {doctor.professionalTitle} · {doctor.departmentName}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-foreground">
                  Reg #{doctor.registrationNumber}
                </span>
                <span>·</span>
                <span>{doctor.experience} years clinical experience</span>
                <span>·</span>
                <span>Submitted {formatDate(doctor.submittedAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DoctorApplicationStatusBadge status={doctor.applicationStatus} />
            <AccountStatusBadge status={doctor.accountStatus} />
          </div>
        </div>
      </div>

      {/* Main Content + Decision Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Credentials & Bio */}
          <section
            aria-labelledby="clinical-profile-heading"
            className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-2xs"
          >
            <h2
              id="clinical-profile-heading"
              className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"
            >
              <Stethoscope
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <span>Clinical Profile & Qualifications</span>
            </h2>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Professional Biography
              </h3>
              <p className="text-sm leading-relaxed text-foreground/90">
                {doctor.biography}
              </p>
            </div>

            <Separator />

            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Specialization Focus
                </dt>
                <dd className="font-medium text-foreground">
                  {doctor.specialization}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Consultation Fee & Modes
                </dt>
                <dd className="font-medium text-foreground">
                  {formatCurrency(doctor.consultationFee)} ·{" "}
                  {doctor.consultationModes.join(", ")}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Email Address
                </dt>
                <dd className="flex items-center gap-1.5 font-medium text-foreground">
                  <Mail className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>{doctor.email}</span>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Contact Phone
                </dt>
                <dd className="flex items-center gap-1.5 font-medium text-foreground">
                  <Phone className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>{doctor.phone || "Not provided"}</span>
                </dd>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <dt className="text-xs font-medium text-muted-foreground">
                  Clinic Affiliation & Location
                </dt>
                <dd className="flex flex-wrap items-center gap-3 font-medium text-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2
                      className="size-3.5 text-muted-foreground"
                      aria-hidden="true"
                    />
                    {doctor.clinicName || "Clinic pending"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {doctor.clinicAddress
                      ? `${doctor.clinicAddress} (${doctor.city})`
                      : doctor.city}
                  </span>
                </dd>
              </div>
            </dl>

            <Separator />

            <div className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <GraduationCap className="size-3.5" aria-hidden="true" />
                <span>Academic Qualifications</span>
              </h3>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {doctor.qualifications.map((q, index) => (
                  <li
                    key={`${q.degree}-${index}`}
                    className="rounded-xl border border-border/70 bg-muted/20 px-3.5 py-2.5 text-xs"
                  >
                    <p className="font-semibold text-foreground">{q.degree}</p>
                    <p className="text-muted-foreground">
                      {q.institution} · {q.year}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {doctor.medicalConditions.length > 0 ? (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Treated Conditions
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {doctor.medicalConditions.map((condition) => (
                    <Badge key={condition} variant="secondary" className="text-xs">
                      {condition}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {/* Secure Document Viewer */}
          <DoctorCredentialViewer
            doctorId={doctor.id}
            documents={doctor.documents}
          />
        </div>

        {/* Sticky Governance Actions */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:sticky lg:top-24">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Review & Governance Actions
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Application approval, trust badge verification, and account access
              remain independent controls.
            </p>

            <div className="mt-4 space-y-2.5">
              {doctor.applicationStatus !== "approved" ? (
                <Button
                  type="button"
                  className="w-full justify-start"
                  onClick={() => setApproveOpen(true)}
                >
                  <CheckCircle2 className="mr-2 size-4" aria-hidden="true" />
                  Approve Doctor Application
                </Button>
              ) : null}

              {doctor.applicationStatus !== "rejected" ? (
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full justify-start"
                  onClick={() => setRejectOpen(true)}
                >
                  <XCircle className="mr-2 size-4" aria-hidden="true" />
                  Reject Application
                </Button>
              ) : null}

              <Separator className="my-2" />

              {doctor.applicationStatus === "approved" ? (
                <Button
                  type="button"
                  variant={doctor.isVerified ? "outline" : "default"}
                  className="w-full justify-start"
                  onClick={() => setVerifyOpen(true)}
                >
                  {doctor.isVerified ? (
                    <>
                      <ShieldOff className="mr-2 size-4" aria-hidden="true" />
                      Remove Verification Badge
                    </>
                  ) : (
                    <>
                      <BadgeCheck className="mr-2 size-4" aria-hidden="true" />
                      Grant Verification Badge
                    </>
                  )}
                </Button>
              ) : (
                <p className="rounded-lg border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
                  Approve application first to grant the public CareSync
                  Verification Badge.
                </p>
              )}

              <Separator className="my-2" />

              {doctor.accountStatus === "suspended" ? (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setReactivateTarget(toUserTarget(doctor))}
                >
                  <CheckCircle2
                    className="mr-2 size-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  Reactivate Doctor Account
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start border-destructive/30 text-destructive hover:bg-destructive-subtle hover:text-destructive"
                  onClick={() => setSuspendTarget(toUserTarget(doctor))}
                >
                  <Ban className="mr-2 size-4" aria-hidden="true" />
                  Suspend Doctor Account
                </Button>
              )}
            </div>

            {doctor.reviewedAt ? (
              <p className="mt-4 border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
                Last reviewed on {formatDate(doctor.reviewedAt)}
              </p>
            ) : null}
          </div>
        </aside>
      </div>

      <ApproveDoctorDialog
        doctor={approveOpen ? doctorItemSummary : null}
        onClose={() => setApproveOpen(false)}
      />

      <RejectDoctorDialog
        doctor={rejectOpen ? doctorItemSummary : null}
        onClose={() => setRejectOpen(false)}
      />

      <VerifyDoctorDialog
        doctor={verifyOpen ? doctorItemSummary : null}
        onClose={() => setVerifyOpen(false)}
      />

      <SuspendUserDialog
        user={suspendTarget}
        onClose={() => setSuspendTarget(null)}
      />

      <ReactivateUserDialog
        user={reactivateTarget}
        onClose={() => setReactivateTarget(null)}
      />
    </div>
  );
}
