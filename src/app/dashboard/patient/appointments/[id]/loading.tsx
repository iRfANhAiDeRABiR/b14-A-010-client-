import { Skeleton } from "@/components/ui/skeleton";

export default function PatientAppointmentDetailsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading appointment details"
      className="space-y-6"
    >
      <Skeleton className="h-9 w-48 rounded-lg" />
      <Skeleton className="h-44 rounded-2xl" />
      <Skeleton className="h-56 rounded-2xl" />
      <Skeleton className="h-52 rounded-2xl" />
    </div>
  );
}
