import { DepartmentCardSkeleton } from "@/components/departments/department-card-skeleton";
import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";
import { ClinicCardSkeleton } from "@/features/clinics/components/clinic-card-skeleton";

export default function ClinicsLoading() {
  return (
    <div
      aria-label="Loading clinics and departments directory"
      aria-busy="true"
      className="pb-16 sm:pb-20"
    >
      <section className="border-b border-border/70 bg-hero-bg/75 py-8 sm:py-10">
        <Container className="space-y-3">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-10 w-80 max-w-full" />
          <Skeleton className="h-5 w-xl max-w-full" />
        </Container>
      </section>

      <Container className="mt-7 space-y-12">
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <DepartmentCardSkeleton key={index} />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ClinicCardSkeleton key={index} />
          ))}
        </div>
      </Container>
    </div>
  );
}
