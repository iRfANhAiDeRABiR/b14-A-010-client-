"use client";

import Link from "next/link";
import {
  BriefcaseMedical,
  Building2,
  CalendarClock,
  Heart,
  MapPin,
  Video,
} from "lucide-react";
import { toast } from "sonner";

import {
  formatDoctorAvailability,
  formatDoctorExperience,
  formatDoctorFee,
} from "@/components/doctors/doctor-display.utils";
import { DoctorImage } from "@/components/doctors/doctor-image";
import { DoctorRating } from "@/components/doctors/doctor-rating";
import { VerificationBadge } from "@/components/doctors/verification-badge";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { buildLoginRedirectUrl } from "@/features/auth/utils/auth.utils";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import { SaveDoctorButton } from "@/features/saved-specialists/components/save-doctor-button";
import { cn } from "@/lib/utils";

export interface DoctorCardProps {
  doctor: PublicDoctor;
  priorityImage?: boolean;
  hideSaveButton?: boolean;
  isSaved?: boolean;
  onToggleSave?: (doctorId: string) => void;
  className?: string;
}

export function DoctorCard({
  doctor,
  priorityImage = false,
  hideSaveButton = false,
  isSaved = false,
  onToggleSave,
  className,
}: DoctorCardProps) {
  const { user, isAuthenticated } = useAuth();

  const profileHref = ROUTE_HELPERS.doctorDetails(doctor.id);
  const bookingPath = ROUTE_HELPERS.bookDoctor(doctor.id);
  const guestBookingHref = buildLoginRedirectUrl(bookingPath);

  const isPatient = user?.role === "patient";
  const isNonPatientAuthenticated = isAuthenticated && !isPatient;
  const supportsOnline = doctor.consultationModes.includes("Online");
  const qualificationsText = doctor.qualifications.filter(Boolean).join(", ");

  const fee = formatDoctorFee(doctor.consultationFee, doctor.feeVariesBySlot);
  const availability = formatDoctorAvailability(doctor);
  const showAvailabilityMetadata =
    doctor.nextAvailableSlot !== undefined ||
    doctor.availableSlotCount !== undefined ||
    doctor.hasAvailableSlots !== undefined;

  const handleRestrictedBookClick = () => {
    toast.info(
      "Appointment booking is available for patient accounts. Sign in with a patient account to book a slot."
    );
  };

  return (
    <article
      className={cn(
        "group/doctor-card flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
        className
      )}
    >
      {/* Portrait & Contextual Overlays */}
      <div className="relative">
        <Link
          href={profileHref}
          aria-label={`View profile of ${doctor.fullName}`}
          className="block outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <DoctorImage
            src={doctor.profileImage}
            alt={`Portrait of ${doctor.fullName}, ${doctor.department.name} specialist`}
            name={doctor.fullName}
            priority={priorityImage}
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="pointer-events-auto">
            <VerificationBadge isVerified={doctor.isVerified} variant="overlay" />
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            {supportsOnline ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card/92 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-2xs backdrop-blur-xs">
                <Video
                  className="size-3 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>Online</span>
              </span>
            ) : null}

            {!hideSaveButton ? (
              onToggleSave ? (
                <button
                  type="button"
                  onClick={() => onToggleSave(doctor.id)}
                  aria-label={
                    isSaved
                      ? `Remove ${doctor.fullName} from saved specialists`
                      : `Save ${doctor.fullName} to specialists`
                  }
                  aria-pressed={isSaved}
                  className={cn(
                    "inline-flex size-9 items-center justify-center rounded-full border border-border bg-card/95 shadow-2xs backdrop-blur-xs transition-colors outline-none hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring",
                    isSaved
                      ? "text-destructive"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Heart
                    className={cn("size-4", isSaved && "fill-current")}
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <SaveDoctorButton doctor={doctor} variant="icon" />
              )
            ) : null}
          </div>
        </div>
      </div>

      {/* Main Details */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wide text-primary">
            {doctor.department.name}
          </p>

          <h3 className="font-heading text-lg leading-snug font-semibold text-card-foreground">
            <Link
              href={profileHref}
              title={doctor.fullName}
              className="line-clamp-1 transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
            >
              {doctor.fullName}
            </Link>
          </h3>

          {qualificationsText ? (
            <p
              title={qualificationsText}
              className="line-clamp-1 text-xs text-muted-foreground"
            >
              {qualificationsText}
            </p>
          ) : null}
        </div>

        <DoctorRating
          averageRating={doctor.averageRating}
          totalReviews={doctor.totalReviews}
        />

        <dl className="mt-1 space-y-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <dt className="sr-only">Experience</dt>
            <BriefcaseMedical
              className="size-3.5 shrink-0 text-muted-foreground/80"
              aria-hidden="true"
            />
            <dd className="truncate">
              {formatDoctorExperience(doctor.experience)}
            </dd>
          </div>

          {doctor.clinic.name ? (
            <div className="flex items-center gap-2">
              <dt className="sr-only">Clinic</dt>
              <Building2
                className="size-3.5 shrink-0 text-muted-foreground/80"
                aria-hidden="true"
              />
              <dd className="truncate" title={doctor.clinic.name}>
                {doctor.clinic.name}
              </dd>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <dt className="sr-only">Location</dt>
              <MapPin
                className="size-3.5 shrink-0 text-muted-foreground/80"
                aria-hidden="true"
              />
              <dd className="truncate">{doctor.clinic.city || "Location unavailable"}</dd>
            </div>
            {doctor.consultationModes.length > 0 ? (
              <span className="shrink-0 text-[11px] font-medium text-foreground/75">
                {doctor.consultationModes.join(" · ")}
              </span>
            ) : null}
          </div>

          {showAvailabilityMetadata ? (
            <div className="flex items-center gap-2 pt-0.5">
              <dt className="sr-only">Availability</dt>
              <CalendarClock
                className={cn(
                  "size-3.5 shrink-0",
                  availability.tone === "available"
                    ? "text-success"
                    : "text-muted-foreground/75"
                )}
                aria-hidden="true"
              />
              <dd
                className={cn(
                  "truncate font-medium",
                  availability.tone === "available"
                    ? "text-success"
                    : "text-muted-foreground"
                )}
              >
                {availability.label}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      {/* Consistent Aligned Footer */}
      <div className="mt-auto space-y-3 border-t border-border/70 bg-muted/25 px-5 py-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Consultation Fee
          </span>
          <span
            className={cn(
              "text-base font-bold tracking-tight",
              fee.isAvailable ? "text-foreground" : "text-sm font-medium text-muted-foreground"
            )}
          >
            {fee.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="outline" size="sm" asChild className="h-9 w-full">
            <Link href={profileHref}>View Profile</Link>
          </Button>

          {!availability.hasOpenSlots ? (
            <Button variant="secondary" size="sm" asChild className="h-9 w-full">
              <Link href={profileHref}>Check Schedule</Link>
            </Button>
          ) : isNonPatientAuthenticated ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleRestrictedBookClick}
              className="h-9 w-full"
            >
              Book Now
            </Button>
          ) : (
            <Button variant="default" size="sm" asChild className="h-9 w-full">
              <Link href={isPatient ? bookingPath : guestBookingHref}>
                Book Now
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
