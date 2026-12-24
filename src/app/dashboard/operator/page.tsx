import type { Metadata } from "next";

import { OperatorOverview } from "@/components/dashboard/overview/operator-overview";

export const metadata: Metadata = {
  title: "Doctor Workspace",
  description:
    "CareSync Doctor/Operator workspace for professional verification and practice management.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OperatorDashboardPage() {
  return <OperatorOverview />;
}
