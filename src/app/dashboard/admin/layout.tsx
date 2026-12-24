import * as React from "react";

import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ProtectedRoute } from "@/features/auth/components/protected-route";

export default function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ProtectedRoute
      allowedRoles={["admin"]}
      loadingFallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner label="Verifying administrator access..." centered />
        </div>
      }
    >
      {children}
    </ProtectedRoute>
  );
}
