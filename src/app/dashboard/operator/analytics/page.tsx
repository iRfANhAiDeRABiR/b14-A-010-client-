import * as React from "react";
import type { Metadata } from "next";

import { AnalyticsSkeleton } from "@/features/analytics/components/analytics-skeleton";
import { OperatorAnalytics } from "@/features/analytics/components/operator-analytics";

export const metadata: Metadata = {
  title: "Analytics & Earnings",
  description:
    "Monitor verified consultation revenue, monthly appointment volumes, and patient feedback scores.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OperatorAnalyticsPage() {
  return (
    <React.Suspense fallback={<AnalyticsSkeleton />}>
      <OperatorAnalytics />
    </React.Suspense>
  );
}
