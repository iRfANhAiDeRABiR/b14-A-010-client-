import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export function CheckoutSkeleton() {
  return (
    <div
      aria-label="Loading payment checkout"
      aria-busy="true"
      className="py-6 sm:py-8 lg:py-10"
    >
      <Container className="space-y-6">
        <div className="space-y-2 border-b border-border/70 pb-5">
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)] lg:items-start">
          <div className="space-y-5">
            <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="size-16 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>

            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </Container>
    </div>
  );
}

export function PaymentResultSkeleton() {
  return (
    <div
      aria-label="Loading payment verification"
      aria-busy="true"
      className="py-10 sm:py-14"
    >
      <Container className="max-w-2xl space-y-6">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 text-center sm:p-8">
          <Skeleton className="mx-auto size-14 rounded-2xl" />
          <Skeleton className="mx-auto h-7 w-56" />
          <Skeleton className="mx-auto h-4 w-72 max-w-full" />
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <div className="flex justify-center gap-3 pt-2">
            <Skeleton className="h-10 w-40 rounded-lg" />
            <Skeleton className="h-10 w-36 rounded-lg" />
          </div>
        </div>
      </Container>
    </div>
  );
}
