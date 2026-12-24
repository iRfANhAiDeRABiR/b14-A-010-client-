"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { useRelatedDoctors } from "@/features/doctors/hooks/use-related-doctors";

export interface RelatedDoctorsProps {
  doctorId: string;
  departmentName: string;
}

export function RelatedDoctors({
  doctorId,
  departmentName,
}: RelatedDoctorsProps) {
  const { relatedDoctors, isPending, isError } = useRelatedDoctors({
    doctorId,
    limit: 4,
  });

  if (isError) {
    return null;
  }

  if (!isPending && relatedDoctors.length === 0) {
    return (
      <section
        aria-labelledby="related-specialists-heading"
        className="border-t border-border/70 pt-10"
      >
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="related-specialists-heading"
              className="font-heading text-lg font-semibold text-foreground"
            >
              Explore More {departmentName} Specialists
            </h2>
            <p className="text-sm text-muted-foreground">
              Compare other specialists, consultation fees, and schedules in{" "}
              {departmentName}.
            </p>
          </div>
          <Button variant="outline" asChild className="shrink-0">
            <Link href={ROUTE_HELPERS.doctorsByDepartment(departmentName)}>
              <span>Browse {departmentName}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="related-specialists-heading"
      className="space-y-6 border-t border-border/70 pt-10"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2
            id="related-specialists-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground"
          >
            Other Specialists You May Consider
          </h2>
          <p className="text-sm text-muted-foreground">
            Verified specialists in {departmentName} with open consultation
            schedules.
          </p>
        </div>

        <Button variant="ghost" asChild className="self-start sm:self-end">
          <Link href={ROUTE_HELPERS.doctorsByDepartment(departmentName)}>
            <span>All {departmentName} Doctors</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {isPending ? (
        <div
          aria-label="Loading related specialists"
          aria-busy="true"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <DoctorCardSkeleton key={`related-skeleton-${index}`} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {relatedDoctors.map((doc) => (
            <DoctorCard key={doc.id} doctor={doc} />
          ))}
        </div>
      )}
    </section>
  );
}
