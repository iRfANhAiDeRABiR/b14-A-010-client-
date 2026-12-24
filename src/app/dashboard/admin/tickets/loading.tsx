import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export default function AdminTicketsLoading() {
  return <AdminTableSkeleton rows={5} columns={5} />;
}
