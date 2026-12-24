"use client";

import Link from "next/link";
import {
  AlertOctagon,
  Ban,
  CheckCircle2,
  Clock,
  FileEdit,
  Headphones,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import { VerificationStatusBadge } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { OperatorApplicationStatus } from "@/features/operator/types/operator.types";
import { resolveOperatorDisplayStatus } from "@/features/operator/types/operator.types";
import { cn } from "@/lib/utils";
import type { OperatorVerificationDisplayStatus } from "@/types/dashboard";

export interface ApplicationStatusProps {
  accountStatus?: string;
  applicationStatus: OperatorApplicationStatus;
  isVerified: boolean;
  rejectionReason?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  isEditing?: boolean;
  onStartEdit?: () => void;
}

function formatDateLabel(raw: string | null | undefined): string | null {
  if (!raw) {
    return null;
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

const STATUS_CONFIG: Record<
  OperatorVerificationDisplayStatus,
  {
    title: string;
    description: string;
    icon: typeof ShieldCheck;
    containerClass: string;
    iconClass: string;
  }
> = {
  "Not Submitted": {
    title: "Complete Your Professional Verification",
    description:
      "Submit your clinical credentials, qualifications, and protected medical registration documents below to appear in the CareSync specialist directory.",
    icon: FileEdit,
    containerClass: "border-border bg-card",
    iconClass: "bg-accent text-primary",
  },
  Pending: {
    title: "Application Under Administrator Review",
    description:
      "Thank you for submitting your credentials. CareSync administrators are reviewing your medical license and professional details. You will be notified once verification is finalized.",
    icon: Clock,
    containerClass: "border-warning-border bg-warning-subtle/40",
    iconClass: "bg-warning-subtle text-warning",
  },
  Approved: {
    title: "Application Approved",
    description:
      "Your professional application has been approved by our clinical review team. Verified specialist listing privileges activate once final backend verification completes.",
    icon: CheckCircle2,
    containerClass: "border-success-border bg-success-subtle/40",
    iconClass: "bg-success-subtle text-success",
  },
  Verified: {
    title: "Verified Medical Specialist",
    description:
      "Your medical credentials are verified on CareSync. Patients can trust your verified status across search results and specialist profiles.",
    icon: ShieldCheck,
    containerClass: "border-primary/30 bg-accent/55",
    iconClass: "bg-primary/15 text-primary",
  },
  Rejected: {
    title: "Verification Requires Updates",
    description:
      "Your previous submission could not be approved as submitted. Review the administrator feedback below, update your details or documents, and resubmit for review.",
    icon: Ban,
    containerClass: "border-destructive-border bg-destructive-subtle/45",
    iconClass: "bg-destructive-subtle text-destructive",
  },
  Suspended: {
    title: "Account Restricted",
    description:
      "Your account is currently suspended. Application submissions and schedule actions are restricted until resolved with CareSync Support.",
    icon: AlertOctagon,
    containerClass: "border-destructive-border bg-destructive-subtle/50",
    iconClass: "bg-destructive-subtle text-destructive",
  },
};

export function ApplicationStatus({
  accountStatus,
  applicationStatus,
  isVerified,
  rejectionReason,
  submittedAt,
  reviewedAt,
  isEditing = false,
  onStartEdit,
}: ApplicationStatusProps) {
  const displayStatus = resolveOperatorDisplayStatus({
    accountStatus,
    applicationStatus,
    isVerified,
  });

  const meta = STATUS_CONFIG[displayStatus];
  const Icon = meta.icon;
  const submittedLabel = formatDateLabel(submittedAt);
  const reviewedLabel = formatDateLabel(reviewedAt);

  return (
    <section
      aria-label="Verification status"
      className={cn("rounded-2xl border p-5 sm:p-6", meta.containerClass)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span
            className={cn(
              "inline-flex size-11 shrink-0 items-center justify-center rounded-xl",
              meta.iconClass
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
                {meta.title}
              </h2>
              <VerificationStatusBadge status={displayStatus} />
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {meta.description}
            </p>

            {displayStatus === "Rejected" && rejectionReason ? (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-destructive-border bg-card px-4 py-3 text-sm"
              >
                <p className="text-xs font-semibold tracking-wide text-destructive uppercase">
                  Administrator Feedback
                </p>
                <p className="mt-1 leading-relaxed text-foreground">
                  {rejectionReason}
                </p>
              </div>
            ) : null}

            {(submittedLabel || reviewedLabel) &&
            displayStatus !== "Not Submitted" ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
                {submittedLabel ? (
                  <span>Submitted: {submittedLabel}</span>
                ) : null}
                {reviewedLabel ? <span>Reviewed: {reviewedLabel}</span> : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {displayStatus === "Rejected" && onStartEdit && !isEditing ? (
            <Button type="button" onClick={onStartEdit} className="gap-2">
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Edit &amp; Resubmit</span>
            </Button>
          ) : null}

          {displayStatus === "Suspended" || displayStatus === "Pending" ? (
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link
                href={ROUTE_HELPERS.contactWithSubject("doctor-registration")}
              >
                <Headphones className="size-3.5" aria-hidden="true" />
                <span>Contact Support</span>
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
