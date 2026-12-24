"use client";

import Link from "next/link";
import {
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  ChevronRight,
  Globe,
  Hospital,
  MapPin,
  Video,
} from "lucide-react";

import { formatDoctorExperience } from "@/components/doctors/doctor-display.utils";
import { DoctorImage } from "@/components/doctors/doctor-image";
import { DoctorRating } from "@/components/doctors/doctor-rating";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import type { DoctorDetail } from "@/features/doctors/types/doctor.types";
import { SaveDoctorButton } from "@/features/saved-specialists/components/save-doctor-button";

export interface DoctorProfileHeaderProps {
  doctor: DoctorDetail;
  isDemoPreview?: boolean;
}

export function DoctorProfileHeader({
  doctor,
  isDemoPreview = false,
}: DoctorProfileHeaderProps) {
  const qualificationsText = doctor.qualifications.filter(Boolean).join(", ");

  return (
    <section
      aria-labelledby="doctor-profile-heading"
      className="border-b border-border/70 bg-hero-bg/70 py-7 sm:py-9"
    >
      <div className="mx-auto w-full max-w-[1280px] space-y-6 px-4 sm:px-5 md:px-6 lg:px-8">
        {/* Breadcrumb & Preview Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href={PUBLIC_ROUTES.HOME}
                  className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-muted-foreground/70">
                <ChevronRight className="size-3.5" />
              </li>
              <li>
                <Link
                  href={PUBLIC_ROUTES.DOCTORS}
                  className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Find Specialists
                </Link>
              </li>
              <li aria-hidden="true" className="text-muted-foreground/70">
                <ChevronRight className="size-3.5" />
              </li>
              <li>
                <span
                  aria-current="page"
                  className="font-medium text-foreground"
                >
                  {doctor.fullName}
                </span>
              </li>
            </ol>
          </nav>

          {isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-warning"
            >
              Development Preview Data
            </Badge>
          ) : null}
        </div>

        {/* Main Profile Header Card */}
        <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-start sm:p-6">
          {/* Portrait */}
          <div className="w-32 shrink-0 overflow-hidden rounded-2xl border border-border/80 bg-muted sm:w-44 lg:w-48">
            <DoctorImage
              src={doctor.profileImage}
              alt={`Portrait of ${doctor.fullName}, ${doctor.department.name} specialist`}
              name={doctor.fullName}
              priority
              className="aspect-square"
            />
          </div>

          {/* Identity & Credentials */}
          <div className="min-w-0 flex-1 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={ROUTE_HELPERS.doctorsByDepartment(
                      doctor.department.name
                    )}
                    className="text-xs font-semibold tracking-wide text-primary hover:underline"
                  >
                    {doctor.department.name}
                  </Link>

                  {doctor.isVerified ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          aria-label="Verified Specialist"
                          className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary"
                        >
                          <BadgeCheck
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Verified Specialist</span>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="max-w-xs">
                        Submitted professional profile information has been
                        reviewed by the CareSync team.
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                </div>

                <h1
                  id="doctor-profile-heading"
                  className="font-heading text-[clamp(1.5rem,2.6vw,2.125rem)] leading-tight font-bold tracking-tight text-foreground"
                >
                  {doctor.fullName}
                </h1>

                {doctor.professionalTitle ? (
                  <p className="text-sm font-medium text-muted-foreground">
                    {doctor.professionalTitle}
                  </p>
                ) : null}

                {qualificationsText ? (
                  <p className="text-sm text-muted-foreground">
                    {qualificationsText}
                  </p>
                ) : null}
              </div>

              <div className="shrink-0">
                <SaveDoctorButton doctor={doctor} variant="button" />
              </div>
            </div>

            <DoctorRating
              averageRating={doctor.averageRating}
              totalReviews={doctor.totalReviews}
              className="text-sm"
            />

            <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-border/70 pt-3.5 text-sm text-muted-foreground sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <dt className="sr-only">Experience</dt>
                <BriefcaseMedical
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <dd>{formatDoctorExperience(doctor.experience)}</dd>
              </div>

              <div className="flex items-center gap-2">
                <dt className="sr-only">Location</dt>
                <MapPin
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <dd className="truncate">
                  {doctor.clinic.city || "Location unavailable"}
                </dd>
              </div>

              {doctor.clinic.name ? (
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Clinic</dt>
                  <Building2
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <dd className="truncate">
                    <Link
                      href={ROUTE_HELPERS.clinicDetails(doctor.clinic.id)}
                      className="font-medium text-foreground transition-colors hover:text-primary hover:underline"
                    >
                      {doctor.clinic.name}
                    </Link>
                  </dd>
                </div>
              ) : null}

              {doctor.languages && doctor.languages.length > 0 ? (
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Languages</dt>
                  <Globe
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <dd className="truncate">{doctor.languages.join(", ")}</dd>
                </div>
              ) : null}
            </dl>

            {doctor.consultationModes.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {doctor.consultationModes.map((mode) => (
                  <span
                    key={mode}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/45 px-3 py-1 text-xs font-medium text-foreground"
                  >
                    {mode === "Online" ? (
                      <Video
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <Hospital
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                    )}
                    <span>{mode} Consultation</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
