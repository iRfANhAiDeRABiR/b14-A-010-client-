import { Skeleton } from "@/components/ui/skeleton";

export function PaymentHistorySkeleton({
  includeSummary = true,
}: {
  includeSummary?: boolean;
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading payment history"
      className="space-y-6"
    >
      {includeSummary ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : null}

      <Skeleton className="h-24 rounded-2xl" />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border bg-muted/40 px-4 py-3.5">
          <Skeleton className="h-4 w-full max-w-2xl rounded-md" />
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 p-4">
              <Skeleton className="h-10 w-44 rounded-lg" />
              <Skeleton className="hidden h-8 w-36 rounded-lg sm:block" />
              <Skeleton className="h-8 w-24 rounded-lg" />
              <Skeleton className="h-8 w-28 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
