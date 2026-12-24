"use client";

import { DoctorCard } from "@/components/doctors/doctor-card";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import { cn } from "@/lib/utils";

export interface DoctorResultsGridProps {
  doctors: PublicDoctor[];
  isUpdatingPage?: boolean;
}

export function DoctorResultsGrid({
  doctors,
  isUpdatingPage = false,
}: DoctorResultsGridProps) {
  return (
    <div
      aria-busy={isUpdatingPage}
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 transition-opacity duration-200",
        isUpdatingPage && "opacity-65"
      )}
    >
      {doctors.map((doctor, index) => (
        <DoctorCard
          key={doctor.id}
          doctor={doctor}
          priorityImage={index < 3}
        />
      ))}
    </div>
  );
}
