import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export function DoctorProfileSkeleton() {
  return (
    <div
      aria-label="Loading specialist profile"
      aria-busy="true"
      className="pb-16 sm:pb-20"
    >
      {/* Header Skeleton */}
      <section className="border-b border-border/70 bg-hero-bg/70 py-7 sm:py-9">
        <Container className="space-y-6">
          <Skeleton className="h-4 w-56" />

          <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 sm:flex-row">
            <Skeleton className="size-32 shrink-0 rounded-2xl sm:size-44 lg:size-48" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-8 w-72 max-w-full" />
              <Skeleton className="h-4 w-56 max-w-full" />
              <Skeleton className="h-4 w-36" />
              <div className="grid grid-cols-1 gap-3 border-t border-border/60 pt-4 sm:grid-cols-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Main Content + Booking Sidebar Skeleton */}
      <Container className="mt-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.85fr)_minmax(340px,1fr)] lg:items-start">
          <div className="space-y-6">
            <div className="space-y-3 rounded-2xl border border-border bg-card p-6">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-3/4" />
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
              <Skeleton className="h-6 w-52" />
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          </div>

          <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-6 w-20" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
            <Skeleton className="h-64 w-full rounded-xl" />
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-10 rounded-lg" />
              ))}
            </div>
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
        </div>
      </Container>
    </div>
  );
}
