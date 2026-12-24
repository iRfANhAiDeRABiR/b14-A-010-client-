import { Skeleton } from "@/components/ui/skeleton";

export default function PatientPaymentDetailsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading transaction details"
      className="space-y-6"
    >
      <Skeleton className="h-9 w-48 rounded-lg" />
      <Skeleton className="h-44 rounded-2xl" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
      <Skeleton className="h-40 rounded-2xl" />
    </div>
  );
}
