import type { Metadata } from "next";

import { AdminOverview } from "@/components/dashboard/overview/admin-overview";

export const metadata: Metadata = {
  title: "Admin Overview",
  description:
    "CareSync Administration Dashboard for platform oversight, doctor verification, and operations.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDashboardPage() {
  return <AdminOverview />;
}
