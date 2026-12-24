import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface DoctorListSkeletonProps {
  className?: string;
}

export function DoctorListSkeleton({ className }: DoctorListSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card shadow-xs",
        className
      )}
    >
      <div className="grid grid-cols-1 md:grid-cols-[196px_minmax(0,1fr)_216px]">
        <Skeleton className="aspect-[4/3] w-full rounded-none md:aspect-auto md:min-h-[212px]" />

        <div className="flex flex-col justify-between gap-3 p-5">
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3.5 w-32" />
          </div>

          <div className="grid grid-cols-1 gap-2 border-t border-border/60 pt-3 sm:grid-cols-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-48 sm:col-span-2" />
          </div>

          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-md" />
            <Skeleton className="h-6 w-24 rounded-md" />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-border/70 bg-muted/25 p-5 md:border-t-0 md:border-l">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-3.5 w-32" />
          </div>

          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-1">
            <Skeleton className="h-9 w-full rounded-lg" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
