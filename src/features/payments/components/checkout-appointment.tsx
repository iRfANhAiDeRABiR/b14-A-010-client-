"use client";

import Link from "next/link";
import { Edit3, Mail, Phone, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PRIVATE_ROUTES } from "@/constants/routes";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { CheckoutDoctorCard } from "@/features/payments/components/checkout-doctor-card";
import type { UserProfile } from "@/features/profile/types/profile.types";

export interface CheckoutAppointmentProps {
  appointment: AppointmentRecord;
  profile: UserProfile | null;
  isLoadingProfile: boolean;
}

export function CheckoutAppointment({
  appointment,
  profile,
  isLoadingProfile,
}: CheckoutAppointmentProps) {
  return (
    <div className="space-y-5">
      <CheckoutDoctorCard appointment={appointment} />

      {/* Compact Authenticated Patient Billing Summary */}
      <section
        aria-label="Patient billing information"
        className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Patient Billing Information
          </h2>
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href={PRIVATE_ROUTES.PROFILE}>
              <Edit3 className="size-3.5" aria-hidden="true" />
              <span>Edit Profile</span>
            </Link>
          </Button>
        </div>

        {isLoadingProfile ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-4 w-56" />
          </div>
        ) : (
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div className="space-y-0.5">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <UserRound className="size-3.5 text-primary" aria-hidden="true" />
                <span>Name</span>
              </dt>
              <dd className="font-medium text-foreground">
                {profile?.name ??
                  appointment.patient?.name ??
                  "Authenticated Patient"}
              </dd>
            </div>

            <div className="space-y-0.5">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Mail className="size-3.5 text-primary" aria-hidden="true" />
                <span>Email</span>
              </dt>
              <dd className="break-all font-medium text-foreground">
                {profile?.email ?? appointment.patient?.email ?? "—"}
              </dd>
            </div>

            <div className="space-y-0.5">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Phone className="size-3.5 text-primary" aria-hidden="true" />
                <span>Phone</span>
              </dt>
              <dd className="font-medium text-foreground">
                {profile?.phone || appointment.patient?.phone || "Not provided"}
              </dd>
            </div>
          </dl>
        )}
      </section>
    </div>
  );
}
