import { Suspense } from "react";
import type { Metadata } from "next";

import { AdminOverview } from "@/components/dashboard/overview/admin-overview";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export const metadata: Metadata = {
  title: "Admin Overview",
  description:
    "CareSync Administration Dashboard for platform analytics, bookings, revenue auditing, and operations.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton rows={6} columns={5} />}>
      <AdminOverview />
    </Suspense>
  );
}
