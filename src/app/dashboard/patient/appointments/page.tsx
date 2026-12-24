import * as React from "react";
import type { Metadata } from "next";

import { Skeleton } from "@/components/ui/skeleton";
import { PatientAppointments } from "@/features/appointments/components/patient-appointments";

export const metadata: Metadata = {
  title: "My Appointments",
  description:
    "View upcoming, pending payment, completed, and cancelled consultations on CareSync.",
  robots: {
    index: false,
    follow: false,
  },
};

function AppointmentsLoadingFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading appointments page"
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

export default function PatientAppointmentsPage() {
  return (
    <React.Suspense fallback={<AppointmentsLoadingFallback />}>
      <PatientAppointments />
    </React.Suspense>
  );
}
