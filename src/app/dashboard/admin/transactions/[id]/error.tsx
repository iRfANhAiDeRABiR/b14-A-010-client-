"use client";

import Link from "next/link";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Button } from "@/components/ui/button";
import { ADMIN_ROUTES } from "@/constants/routes";

export default function AdminTransactionDetailsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <DashboardError
        title="Unable to load Transaction Details"
        message="An unexpected error interrupted loading this payment audit record."
        onRetry={reset}
        homeHref={ADMIN_ROUTES.TRANSACTIONS}
        homeLabel="Back to Transactions"
      />
      <div>
        <Button asChild size="sm" variant="outline">
          <Link href={ADMIN_ROUTES.TRANSACTIONS}>Back to Transactions</Link>
        </Button>
      </div>
    </div>
  );
}
