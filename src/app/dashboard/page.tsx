"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getDashboardPath } from "@/features/auth/utils/auth.utils";

export default function DashboardIndexPage() {
  const { user } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, router]);

  return (
    <div className="flex min-h-[55vh] items-center justify-center py-12">
      <LoadingSpinner
        size="md"
        label="Opening your CareSync dashboard..."
        centered
      />
    </div>
  );
}
