import { Suspense } from "react";
import type { Metadata } from "next";

import { AdminTableSkeleton } from "@/features/admin/components/shared/admin-table-skeleton";
import { AdminTickets } from "@/features/admin/components/tickets/admin-tickets";

export const metadata: Metadata = {
  title: "Support Tickets",
  description:
    "Review support requests submitted through CareSync Support and manage resolution statuses.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminTicketsPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton rows={5} columns={5} />}>
      <AdminTickets />
    </Suspense>
  );
}
