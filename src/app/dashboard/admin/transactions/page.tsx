import { Suspense } from "react";
import type { Metadata } from "next";

import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";
import { AdminTransactions } from "@/features/admin/components/transactions/admin-transactions";

export const metadata: Metadata = {
  title: "Transactions",
  description:
    "Audit platform payment transactions, SSLCommerz gateway verification states, and verified revenue.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminTransactionsPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton rows={6} columns={7} />}>
      <AdminTransactions />
    </Suspense>
  );
}
