import { Skeleton } from "@/components/ui/skeleton";

export default function PatientAppointmentsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading appointments"
      className="space-y-6"
    >
      <div className="space-y-2">
        <Skeleton className="h-8 w-52 rounded-lg" />
        <Skeleton className="h-4 w-80 max-w-full rounded-md" />
      </div>
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}
