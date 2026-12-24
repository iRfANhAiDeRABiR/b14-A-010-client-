"use client";

import Link from "next/link";
import { Stethoscope } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface PaymentHistoryHeaderProps {
  isDemoPreview?: boolean;
}

export function PaymentHistoryHeader({
  isDemoPreview = false,
}: PaymentHistoryHeaderProps) {
  return (
    <DashboardPageHeader
      title="Payment History"
      description="Review your consultation payments, check transaction details and download your receipts."
      badge={
        isDemoPreview ? (
          <Badge
            variant="outline"
            className="border-warning-border bg-warning-subtle text-warning"
          >
            Development Preview Data
          </Badge>
        ) : undefined
      }
      actions={
        <Button asChild size="sm" className="gap-1.5">
          <Link href={PUBLIC_ROUTES.DOCTORS}>
            <Stethoscope className="size-4" aria-hidden="true" />
            <span>Book Appointment</span>
          </Link>
        </Button>
      }
    />
  );
}
