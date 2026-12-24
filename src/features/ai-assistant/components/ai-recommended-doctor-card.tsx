"use client";

import Link from "next/link";
import {
  BriefcaseMedical,
  Building2,
  CalendarCheck,
  CalendarClock,
  MapPin,
  Video,
} from "lucide-react";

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
import type { RecommendedDoctor } from "@/features/ai-assistant/types/ai-chat.types";

export interface AIRecommendedDoctorCardProps {
  doctor: RecommendedDoctor;
}

export function AIRecommendedDoctorCard({
  doctor,
}: AIRecommendedDoctorCardProps) {
  const profileHref = ROUTE_HELPERS.doctorDetails(doctor.id);
  const bookingHref = ROUTE_HELPERS.bookDoctor(doctor.id);

  const fee = formatDoctorFee(doctor.consultationFee);
  const availability = formatDoctorAvailability(doctor);
  const showAvailability =
    doctor.nextAvailableSlot !== undefined ||
    doctor.availableSlotCount !== undefined ||
    doctor.hasAvailableSlots !== undefined;
  const supportsOnline = doctor.consultationModes.includes("Online");

  return (
    <article className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-card shadow-2xs transition-colors hover:border-primary/35">
      <div>
        <div className="relative">
          <DoctorImage
            src={doctor.profileImage}
            alt={`Portrait of ${doctor.fullName}`}
            name={doctor.fullName}
            className="aspect-[16/10]"
          />
          {doctor.isVerified ? (
            <VerificationBadge
              isVerified
              variant="overlay"
              className="absolute top-2.5 right-2.5"
            />
          ) : null}
        </div>

        <div className="space-y-2.5 p-3.5">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
              {doctor.department.name}
            </p>
            <h4 className="truncate font-heading text-sm font-semibold text-foreground">
              {doctor.fullName}
            </h4>
            {doctor.professionalTitle ? (
              <p className="truncate text-xs text-muted-foreground">
                {doctor.professionalTitle}
              </p>
            ) : null}
          </div>

          <DoctorRating
            averageRating={doctor.averageRating}
            totalReviews={doctor.totalReviews}
          />

          <ul className="space-y-1 text-xs text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <BriefcaseMedical className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{formatDoctorExperience(doctor.experience)}</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {doctor.clinic.name} ·{" "}
                <MapPin className="inline size-3" aria-hidden="true" />{" "}
                {doctor.clinic.city}
              </span>
            </li>
            {supportsOnline ? (
              <li className="flex items-center gap-1.5 text-primary">
                <Video className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Online & In-Person options</span>
              </li>
            ) : null}
            {showAvailability ? (
              <li className="flex items-center gap-1.5">
                <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{availability.label}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-border/70 p-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Consultation Fee</span>
          <span className="font-heading text-sm font-bold text-foreground tabular-nums">
            {fee.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button asChild size="sm" variant="outline" className="text-xs">
            <Link href={profileHref}>View Profile</Link>
          </Button>
          <Button asChild size="sm" className="text-xs">
            <Link href={bookingHref}>
              <CalendarCheck className="mr-1 size-3.5" aria-hidden="true" />
              Book
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
