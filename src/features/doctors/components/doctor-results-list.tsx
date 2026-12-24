"use client";

import { DoctorListCard } from "@/components/doctors/doctor-list-card";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import { cn } from "@/lib/utils";

export interface DoctorResultsListProps {
  doctors: PublicDoctor[];
  isUpdatingPage?: boolean;
}

export function DoctorResultsList({
  doctors,
  isUpdatingPage = false,
}: DoctorResultsListProps) {
  return (
    <div
      aria-busy={isUpdatingPage}
      className={cn(
        "flex flex-col gap-4 transition-opacity duration-200",
        isUpdatingPage && "opacity-65"
      )}
    >
      {doctors.map((doctor, index) => (
        <DoctorListCard
          key={doctor.id}
          doctor={doctor}
          priorityImage={index < 2}
        />
      ))}
    </div>
  );
}
