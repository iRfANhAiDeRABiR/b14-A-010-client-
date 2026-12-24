import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export function BookingSkeleton() {
  return (
    <div
      aria-label="Loading appointment booking"
      aria-busy="true"
      className="py-6 sm:py-8 lg:py-10"
    >
      <Container className="space-y-6">
        {/* Header skeleton */}
        <div className="space-y-2 border-b border-border/70 pb-5">
          <Skeleton className="h-4 w-72 max-w-full" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>

        {/* Stepper skeleton */}
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-14 rounded-xl" />
          ))}
        </div>

        {/* Two-column checkout layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(310px,1fr)] lg:items-start">
          <div className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Skeleton className="h-72 w-full rounded-xl" />
              <Skeleton className="h-72 w-full rounded-xl" />
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <Skeleton className="h-5 w-40" />
            <div className="flex items-center gap-3">
              <Skeleton className="size-14 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-24" />
              </div>
            </div>
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        </div>
      </Container>
    </div>
  );
}
