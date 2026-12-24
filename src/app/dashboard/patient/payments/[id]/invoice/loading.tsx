import { Skeleton } from "@/components/ui/skeleton";

export default function PatientPaymentInvoiceLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading invoice preview"
      className="space-y-6"
    >
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-9 w-40 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24 rounded-lg" />
          <Skeleton className="h-9 w-36 rounded-lg" />
        </div>
      </div>
      <Skeleton className="mx-auto h-[680px] max-w-[820px] rounded-2xl" />
    </div>
  );
}
