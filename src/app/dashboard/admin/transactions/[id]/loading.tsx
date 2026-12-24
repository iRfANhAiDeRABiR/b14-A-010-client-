import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";

export default function AdminTransactionDetailsLoading() {
  return <AdminTableSkeleton rows={4} columns={4} />;
}
