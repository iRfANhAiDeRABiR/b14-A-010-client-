import type { Metadata } from "next";
import * as React from "react";

import { DashboardShell } from "@/components/dashboard/layout/dashboard-shell";
import { DashboardLoading } from "@/components/dashboard/shared/dashboard-shared";
import { ProtectedRoute } from "@/features/auth/components/protected-route";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | CareSync Dashboard",
  },
  description: "Private CareSync healthcare management workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ProtectedRoute loadingFallback={<DashboardLoading />}>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedRoute>
  );
}
