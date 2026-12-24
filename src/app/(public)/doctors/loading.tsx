import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function DoctorsLoading() {
  return (
    <div
      aria-label="Loading medical specialists directory"
      aria-busy="true"
      className="pb-16 sm:pb-20"
    >
      {/* Header skeleton */}
      <section className="border-b border-border/70 bg-hero-bg/75 py-8 sm:py-10">
        <Container className="space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-10 w-72 max-w-full" />
          <Skeleton className="h-5 w-xl max-w-full" />
        </Container>
      </section>

      <Container className="mt-6 space-y-6">
        {/* Search bar skeleton */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl lg:w-44" />
          </div>
        </div>

        {/* Main grid skeleton */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Sidebar skeleton */}
          <div className="hidden rounded-2xl border border-border bg-card p-5 lg:block">
            <Skeleton className="mb-5 h-6 w-24" />
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="space-y-2 border-t border-border/60 pt-4 first:border-t-0 first:pt-0">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-8 w-full rounded-lg" />
                  <Skeleton className="h-8 w-5/6 rounded-lg" />
                </div>
              ))}
            </div>
          </div>

          {/* Results skeleton */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
              <Skeleton className="h-5 w-48" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-44 rounded-lg" />
                <Skeleton className="h-9 w-20 rounded-lg" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <DoctorCardSkeleton key={index} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
