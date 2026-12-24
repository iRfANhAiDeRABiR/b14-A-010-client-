import { Suspense } from "react";
import type { Metadata } from "next";

import { DoctorManagement } from "@/features/admin/components/doctors/doctor-management";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export const metadata: Metadata = {
  title: "Doctor Verification",
  description:
    "Review specialist applications, approve medical licenses, and manage doctor verification badges.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDoctorsPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton rows={6} columns={6} />}>
      <DoctorManagement />
    </Suspense>
  );
}
