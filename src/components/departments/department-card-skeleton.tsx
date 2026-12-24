import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface DepartmentCardSkeletonProps {
  className?: string;
}

export function DepartmentCardSkeleton({
  className,
}: DepartmentCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-full flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xs",
        className
      )}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <Skeleton className="size-12 rounded-xl" />
          <Skeleton className="size-4 rounded-md" />
        </div>

        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  );
}
