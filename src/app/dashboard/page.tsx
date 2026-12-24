"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Container } from "@/components/shared/container";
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
    <Container className="flex min-h-[60vh] items-center justify-center py-16">
      <LoadingSpinner
        size="md"
        label="Opening your CareSync dashboard..."
        centered
      />
    </Container>
  );
}
