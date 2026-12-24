import Link from "next/link";
import { ArrowRight, Headphones, ShieldCheck, Stethoscope } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { Button } from "@/components/ui/button";
import { OPERATOR_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import type { UserProfile } from "@/features/profile/types/profile.types";

export interface AccountInformationProps {
  profile: UserProfile;
}

export function AccountInformation({ profile }: AccountInformationProps) {
  return (
    <DashboardSection
      title="Account & Security Overview"
      description="Your CareSync session is secured with HttpOnly cookie authentication."
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <ShieldCheck className="size-4" aria-hidden="true" />
          </span>
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-foreground">
              Need help updating your email or account access?
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Contact CareSync Support for email verification changes, account
              recovery questions, or privacy inquiries.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {profile.role === "operator" ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={OPERATOR_ROUTES.PROFILE}>
                <Stethoscope className="size-3.5" aria-hidden="true" />
                <span>Professional Profile</span>
              </Link>
            </Button>
          ) : null}

          <Button variant="outline" size="sm" asChild>
            <Link href={ROUTE_HELPERS.contactWithSubject("account")}>
              <Headphones className="size-3.5" aria-hidden="true" />
              <span>Account Support</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </DashboardSection>
  );
}
