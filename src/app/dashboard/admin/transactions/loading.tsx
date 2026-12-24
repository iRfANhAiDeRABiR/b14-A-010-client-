import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export default function AdminTransactionsLoading() {
  return <AdminTableSkeleton rows={6} columns={7} />;
}
