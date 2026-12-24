import { ChartLoading } from "@/components/dashboard/charts";
import { Skeleton } from "@/components/ui/skeleton";

export function AnalyticsSkeleton() {
  return (
    <div
      aria-label="Loading doctor analytics and earnings"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>

      <Skeleton className="h-14 w-full rounded-2xl" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-32 w-full rounded-2xl" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-5 lg:col-span-8">
          <Skeleton className="mb-4 h-6 w-40" />
          <ChartLoading heightClassName="h-[270px]" />
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 lg:col-span-4">
          <Skeleton className="mb-4 h-6 w-40" />
          <ChartLoading heightClassName="h-[270px]" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-5 lg:col-span-7">
          <Skeleton className="mb-4 h-6 w-44" />
          <ChartLoading heightClassName="h-[260px]" />
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 lg:col-span-5">
          <Skeleton className="mb-4 h-6 w-44" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
