"use client";

import Link from "next/link";
import { ArrowRight, BookmarkCheck, HeartHandshake } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardEmptyState } from "@/components/dashboard/shared/dashboard-shared";
import { DoctorImage } from "@/components/doctors/doctor-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import type { SavedSpecialistRecord } from "@/features/saved-specialists/types/saved-specialist.types";
import { formatCurrency } from "@/utils";

export interface SavedDoctorsPreviewProps {
  doctors: SavedSpecialistRecord[];
  isLoading: boolean;
}

export function SavedDoctorsPreview({
  doctors,
  isLoading,
}: SavedDoctorsPreviewProps) {
  return (
    <DashboardSection
      title="Saved Specialists"
      description="Doctors you bookmarked for faster scheduling and comparison."
      action={
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={PATIENT_ROUTES.SAVED}>
            <span>Manage Saved</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <DashboardEmptyState
          icon={HeartHandshake}
          title="No saved specialists yet"
          description="Bookmark trusted doctors while browsing the specialist directory so they are easy to reach next time."
          action={
            <Button asChild size="sm">
              <Link href={PUBLIC_ROUTES.DOCTORS}>Discover Doctors</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {doctors.slice(0, 3).map((doctor) => (
            <article
              key={doctor.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-2xs transition-colors hover:border-primary/30"
            >
              <div className="flex items-start gap-3">
                <div className="w-16 shrink-0 overflow-hidden rounded-xl border border-border">
                  <DoctorImage
                    src={doctor.profileImage}
                    alt={doctor.fullName}
                    name={doctor.fullName}
                    className="aspect-square"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <Link
                    href={ROUTE_HELPERS.doctorDetails(doctor.id)}
                    className="line-clamp-1 font-heading text-sm font-semibold text-foreground hover:text-primary hover:underline"
                  >
                    {doctor.fullName}
                  </Link>
                  <p className="line-clamp-1 text-xs font-medium text-primary">
                    {doctor.department.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <Badge variant="outline" className="text-[11px]">
                      {formatCurrency(doctor.consultationFee)}
                    </Badge>
                    {doctor.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                        <BookmarkCheck
                          className="size-3 text-primary"
                          aria-hidden="true"
                        />
                        Verified
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="outline" className="flex-1 text-xs">
                  <Link href={ROUTE_HELPERS.doctorDetails(doctor.id)}>
                    Profile
                  </Link>
                </Button>
                <Button asChild size="sm" className="flex-1 text-xs">
                  <Link href={ROUTE_HELPERS.bookDoctor(doctor.id)}>
                    Book Slot
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardSection>
  );
}
