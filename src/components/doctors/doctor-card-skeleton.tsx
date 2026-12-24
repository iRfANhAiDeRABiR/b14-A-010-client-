import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface DoctorCardSkeletonProps {
  className?: string;
}

export function DoctorCardSkeleton({ className }: DoctorCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs",
        className
      )}
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>

        <Skeleton className="h-3.5 w-28" />

        <div className="mt-1 space-y-2.5 border-t border-border/60 pt-3">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3.5 w-44" />
          <Skeleton className="h-3.5 w-32" />
        </div>
      </div>

      <div className="mt-auto space-y-3 border-t border-border/70 bg-muted/25 px-5 py-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-5 w-16" />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
