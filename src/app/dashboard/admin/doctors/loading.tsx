import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export default function AdminDoctorsLoading() {
  return <AdminTableSkeleton rows={6} columns={6} />;
}
