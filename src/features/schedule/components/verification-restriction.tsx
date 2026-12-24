"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Ban,
  Clock,
  Headphones,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { OPERATOR_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import type { OperatorScheduleEligibility } from "@/features/schedule/types/slot.types";

export interface VerificationRestrictionProps {
  eligibility: OperatorScheduleEligibility;
}

export function VerificationRestriction({
  eligibility,
}: VerificationRestrictionProps) {
  if (eligibility.canManageSlots) {
    return null;
  }

  if (eligibility.state === "suspended") {
    return (
      <section
        role="alert"
        aria-label="Account scheduling restriction"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-destructive-border bg-destructive-subtle/35 p-5 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
            <Ban className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Account Scheduling Suspended
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Your CareSync provider account is currently suspended from creating
              or modifying consultation slots. Contact CareSync support for account
              review and reactivation assistance.
            </p>
          </div>
        </div>

        <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5">
          <Link href={ROUTE_HELPERS.contactWithSubject("doctor-registration")}>
            <Headphones className="size-4" aria-hidden="true" />
            <span>Contact Support</span>
          </Link>
        </Button>
      </section>
    );
  }

  if (eligibility.state === "rejected") {
    return (
      <section
        role="alert"
        aria-label="Application requires updates"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-destructive-border bg-destructive-subtle/30 p-5 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1.5">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Your application requires additional information.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Schedule publishing is locked until your updated professional profile
              and medical credentials are reviewed and approved by an administrator.
            </p>
            {eligibility.rejectionReason ? (
              <p className="rounded-lg border border-destructive-border bg-card/80 px-3 py-2 text-xs text-foreground">
                <strong className="font-semibold">Reviewer note:</strong>{" "}
                {eligibility.rejectionReason}
              </p>
            ) : null}
          </div>
        </div>

        <Button asChild size="sm" className="shrink-0 gap-1.5">
          <Link href={OPERATOR_ROUTES.PROFILE}>
            <Stethoscope className="size-4" aria-hidden="true" />
            <span>Review and Resubmit</span>
          </Link>
        </Button>
      </section>
    );
  }

  if (eligibility.state === "pending") {
    return (
      <section
        role="status"
        aria-label="Verification pending approval"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-warning-border bg-warning-subtle/40 p-5 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning/15 text-warning">
            <Clock className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Your professional application is under review.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Publishing and editing consultation slots requires administrator
              approval of your medical registration and clinic credentials.
            </p>
          </div>
        </div>

        <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5">
          <Link href={OPERATOR_ROUTES.PROFILE}>View Application Status</Link>
        </Button>
      </section>
    );
  }

  if (eligibility.state === "not_submitted") {
    return (
      <section
        role="status"
        aria-label="Complete professional profile required"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/30 bg-accent/55 p-5 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Stethoscope className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Complete your professional profile before publishing consultation slots.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Submit your specialty, BMDC registration, clinic affiliation, and
              consultation fee so administrators can approve your CareSync schedule.
            </p>
          </div>
        </div>

        <Button asChild size="sm" className="shrink-0 gap-1.5">
          <Link href={OPERATOR_ROUTES.PROFILE}>Complete Professional Profile</Link>
        </Button>
      </section>
    );
  }

  return (
    <section
      role="status"
      aria-label="Schedule permissions restricted"
      className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <ShieldAlert className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Schedule Publishing Restricted
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Your account does not currently have active permission to publish new
            consultation slots. Review your professional profile or contact support.
          </p>
        </div>
      </div>

      <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5">
        <Link href={OPERATOR_ROUTES.PROFILE}>Professional Profile</Link>
      </Button>
    </section>
  );
}
