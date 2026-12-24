import type { Metadata } from "next";

import { AdminTicketDetailsView } from "@/features/admin/components/tickets/admin-ticket-details";

export const metadata: Metadata = {
  title: "Support Ticket Details",
  description:
    "Review contact support submission details, ticket history, and update resolution status.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminTicketDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminTicketDetailsView ticketId={id} />;
}
