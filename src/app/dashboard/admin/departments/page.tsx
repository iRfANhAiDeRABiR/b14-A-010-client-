import { Suspense } from "react";
import type { Metadata } from "next";

import { DepartmentManagement } from "@/features/admin/components/departments/department-management";
import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export const metadata: Metadata = {
  title: "Medical Departments",
  description:
    "Create, edit, activate/deactivate, and manage CareSync medical specialty categories.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDepartmentsPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton rows={5} columns={4} />}>
      <DepartmentManagement />
    </Suspense>
  );
}
