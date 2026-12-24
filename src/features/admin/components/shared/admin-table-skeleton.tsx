import { Skeleton } from "@/components/ui/skeleton";

export interface AdminTableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function AdminTableSkeleton({
  rows = 5,
  columns = 5,
}: AdminTableSkeletonProps) {
  return (
    <div
      className="space-y-3 rounded-xl border border-border/80 bg-card p-4"
      aria-busy="true"
      aria-label="Loading records"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: Math.min(columns, 5) }).map((_, idx) => (
          <Skeleton key={idx} className="h-4 w-24" />
        ))}
      </div>
      <div className="space-y-2.5 pt-2">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="flex flex-col gap-2 rounded-lg border border-border/60 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-8 w-24 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
