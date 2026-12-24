"use client";

import Link from "next/link";
import {
  BriefcaseMedical,
  Building2,
  CalendarClock,
  Heart,
  Hospital,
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

export interface DoctorListCardProps {
  doctor: PublicDoctor;
  priorityImage?: boolean;
  hideSaveButton?: boolean;
  isSaved?: boolean;
  onToggleSave?: (doctorId: string) => void;
  className?: string;
}

export function DoctorListCard({
  doctor,
  priorityImage = false,
  hideSaveButton = false,
  isSaved = false,
  onToggleSave,
  className,
}: DoctorListCardProps) {
  const { user, isAuthenticated } = useAuth();

  const profileHref = ROUTE_HELPERS.doctorDetails(doctor.id);
  const bookingPath = ROUTE_HELPERS.bookDoctor(doctor.id);
  const guestBookingHref = buildLoginRedirectUrl(bookingPath);

  const isPatient = user?.role === "patient";
  const isNonPatientAuthenticated = isAuthenticated && !isPatient;
  const qualificationsText = doctor.qualifications.filter(Boolean).join(", ");
  const fee = formatDoctorFee(doctor.consultationFee, doctor.feeVariesBySlot);
  const availability = formatDoctorAvailability(doctor);

  const handleRestrictedBookClick = () => {
    toast.info(
      "Appointment booking is available for patient accounts. Sign in with a patient account to book a slot."
    );
  };

  return (
    <article
      className={cn(
        "group/doctor-card overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/30 hover:shadow-md",
        className
      )}
    >
      <div className="grid grid-cols-1 md:grid-cols-[196px_minmax(0,1fr)_216px]">
        {/* Left: Portrait */}
        <div className="relative bg-muted md:h-full">
          <Link
            href={profileHref}
            aria-label={`View profile of ${doctor.fullName}`}
            className="block h-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <DoctorImage
              src={doctor.profileImage}
              alt={`Portrait of ${doctor.fullName}, ${doctor.department.name} specialist`}
              name={doctor.fullName}
              priority={priorityImage}
              className="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[212px]"
            />
          </Link>

          <div className="pointer-events-none absolute top-3 left-3">
            <div className="pointer-events-auto">
              <VerificationBadge
                isVerified={doctor.isVerified}
                variant="overlay"
              />
            </div>
          </div>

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
                  "absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full border border-border bg-card/95 shadow-2xs backdrop-blur-xs transition-colors outline-none hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring",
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
              <div className="absolute top-3 right-3">
                <SaveDoctorButton doctor={doctor} variant="icon" />
              </div>
            )
          ) : null}
        </div>

        {/* Center: Specialist Information */}
        <div className="flex min-w-0 flex-col justify-between gap-3 p-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-wide text-primary">
                {doctor.department.name}
              </span>
              {doctor.professionalTitle ? (
                <span className="text-xs text-muted-foreground">
                  · {doctor.professionalTitle}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5">
              <h3 className="font-heading text-lg leading-snug font-semibold text-card-foreground">
                <Link
                  href={profileHref}
                  className="transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {doctor.fullName}
                </Link>
              </h3>
              <VerificationBadge
                isVerified={doctor.isVerified}
                variant="inline"
              />
            </div>

            {qualificationsText ? (
              <p className="text-xs text-muted-foreground">
                {qualificationsText}
              </p>
            ) : null}

            <div className="pt-0.5">
              <DoctorRating
                averageRating={doctor.averageRating}
                totalReviews={doctor.totalReviews}
              />
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground sm:grid-cols-2">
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

            <div className="flex items-center gap-2">
              <dt className="sr-only">Location</dt>
              <MapPin
                className="size-3.5 shrink-0 text-muted-foreground/80"
                aria-hidden="true"
              />
              <dd className="truncate">
                {doctor.clinic.city || "Location unavailable"}
              </dd>
            </div>

            {doctor.clinic.name ? (
              <div className="flex items-center gap-2 sm:col-span-2">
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
          </dl>

          {doctor.consultationModes.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {doctor.consultationModes.map((mode) => (
                <span
                  key={mode}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-muted/45 px-2.5 py-1 text-[11px] font-medium text-foreground/85"
                >
                  {mode === "Online" ? (
                    <Video
                      className="size-3 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  ) : (
                    <Hospital
                      className="size-3 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  )}
                  <span>{mode}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right: Fee, Availability & Actions */}
        <div className="flex flex-col justify-between gap-4 border-t border-border/70 bg-muted/25 p-5 md:border-t-0 md:border-l">
          <div className="space-y-2.5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Consultation Fee
              </p>
              <p
                className={cn(
                  "mt-0.5 text-xl font-bold tracking-tight",
                  fee.isAvailable
                    ? "text-foreground"
                    : "text-sm font-medium text-muted-foreground"
                )}
              >
                {fee.label}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <CalendarClock
                className={cn(
                  "size-3.5 shrink-0",
                  availability.tone === "available"
                    ? "text-success"
                    : "text-muted-foreground/75"
                )}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "font-medium",
                  availability.tone === "available"
                    ? "text-success"
                    : "text-muted-foreground"
                )}
              >
                {availability.label}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-1">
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

            <Button variant="outline" size="sm" asChild className="h-9 w-full">
              <Link href={profileHref}>View Profile</Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
