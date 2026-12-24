import { Suspense } from "react";
import type { Metadata } from "next";

import { AdminAppointments } from "@/features/admin/components/bookings/admin-appointments";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export const metadata: Metadata = {
  title: "All Appointments",
  description:
    "Monitor platform-wide consultations across doctors, patients, and medical departments.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton rows={6} columns={7} />}>
      <AdminAppointments />
    </Suspense>
  );
}
