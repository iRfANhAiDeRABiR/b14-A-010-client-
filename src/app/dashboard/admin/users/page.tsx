import { Suspense } from "react";
import type { Metadata } from "next";

import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";
import { UserManagement } from "@/features/admin/components/users/user-management";

export const metadata: Metadata = {
  title: "User Management",
  description:
    "Manage CareSync registered user accounts, platform roles, and account suspension status.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton rows={6} columns={5} />}>
      <UserManagement />
    </Suspense>
  );
}
