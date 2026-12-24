import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export default function AdminDepartmentsLoading() {
  return <AdminTableSkeleton rows={5} columns={4} />;
}
