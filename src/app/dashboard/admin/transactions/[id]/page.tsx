import type { Metadata } from "next";

import { AdminTransactionDetailsView } from "@/features/admin/components/transactions/admin-transaction-details";

export const metadata: Metadata = {
  title: "Transaction Details",
  description:
    "Inspect server-verified transaction metadata, fee breakdown, and authorized official receipt retrieval.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminTransactionDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminTransactionDetailsView transactionId={id} />;
}
