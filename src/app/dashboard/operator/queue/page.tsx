import * as React from "react";
import type { Metadata } from "next";

import { QueuePageSkeleton } from "@/features/consultations/components/consultation-skeleton";
import { PatientQueue } from "@/features/consultations/components/patient-queue";

export const metadata: Metadata = {
  title: "My Patients Queue",
  description:
    "Review scheduled CareSync consultations, mark patient attendance, and manage active clinical sessions.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OperatorPatientQueuePage() {
  return (
    <React.Suspense fallback={<QueuePageSkeleton />}>
      <PatientQueue />
    </React.Suspense>
  );
}
