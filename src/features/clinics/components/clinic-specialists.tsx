"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { useClinicDoctors } from "@/features/clinics/hooks/use-clinic-doctors";
import { DoctorPagination } from "@/features/doctors/components/doctor-pagination";

const CLINIC_DOCTORS_PAGE_SIZE = 8;

export interface ClinicSpecialistsProps {
  clinicId: string;
  clinicName: string;
}

export function ClinicSpecialists({
  clinicId,
  clinicName,
}: ClinicSpecialistsProps) {
  const [page, setPage] = React.useState(1);

  const { doctors, meta, isPending, isFetching, isError, refetch } =
    useClinicDoctors({
      clinicId,
      page,
      limit: CLINIC_DOCTORS_PAGE_SIZE,
    });

  return (
    <section
      aria-labelledby="clinic-specialists-heading"
      className="space-y-6 border-t border-border/70 pt-10"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2
            id="clinic-specialists-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground"
          >
            Specialists at {clinicName}
          </h2>
          <p className="text-sm text-muted-foreground">
            Verified specialists directly affiliated with this medical center.
          </p>
        </div>

        <Button variant="outline" asChild className="self-start sm:self-end">
          <Link href={ROUTE_HELPERS.doctorsByClinic(clinicId)}>
            <span>Filter in Directory</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {isPending ? (
        <div
          aria-label="Loading clinic specialists"
          aria-busy="true"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <DoctorCardSkeleton key={`clinic-doc-skel-${index}`} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load clinic specialists"
          message="We couldn't load the specialists practicing at this clinic right now."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No affiliated specialists listed yet"
          description="Specialists practicing at this facility will appear here once their schedules are published."
          action={
            <Button variant="outline" asChild>
              <Link href={PUBLIC_ROUTES.DOCTORS}>Browse All Specialists</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div
            aria-busy={isFetching}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>

          {meta.totalPages > 1 ? (
            <DoctorPagination
              page={meta.page}
              limit={meta.limit}
              total={meta.total}
              totalPages={meta.totalPages}
              isUpdating={isFetching}
              onPageChange={setPage}
              onLimitChange={() => {}}
            />
          ) : null}
        </>
      )}
    </section>
  );
}
