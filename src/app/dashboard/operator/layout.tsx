import * as React from "react";

import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ProtectedRoute } from "@/features/auth/components/protected-route";

export default function OperatorDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ProtectedRoute
      allowedRoles={["operator"]}
      loadingFallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner label="Verifying doctor workspace access..." centered />
        </div>
      }
    >
      {children}
    </ProtectedRoute>
  );
}
