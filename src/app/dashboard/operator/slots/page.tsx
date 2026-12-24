import * as React from "react";
import type { Metadata } from "next";

import { ScheduleDashboard } from "@/features/schedule/components/schedule-dashboard";
import { ScheduleSkeleton } from "@/features/schedule/components/schedule-skeleton";

export const metadata: Metadata = {
  title: "Manage Schedule",
  description:
    "Create, edit, and manage CareSync consultation availability across monthly, weekly, daily, and list views.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OperatorSchedulePage() {
  return (
    <React.Suspense fallback={<ScheduleSkeleton />}>
      <ScheduleDashboard />
    </React.Suspense>
  );
}
