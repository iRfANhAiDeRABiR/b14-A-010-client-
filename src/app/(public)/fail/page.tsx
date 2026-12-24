import type { Metadata } from "next";
import * as React from "react";

import { BookingAccessRestricted } from "@/features/appointments/components/booking-access-restricted";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { PaymentResultSkeleton } from "@/features/payments/components/checkout-skeleton";
import { PaymentResultLayout } from "@/features/payments/components/payment-result-layout";

export const metadata: Metadata = {
  title: "Payment Status",
  description:
    "Review your CareSync appointment payment attempt status and retry options.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PaymentFailPage() {
  return (
    <ProtectedRoute
      allowedRoles={["patient"]}
      loadingFallback={<PaymentResultSkeleton />}
      unauthorizedFallback={<BookingAccessRestricted />}
    >
      <React.Suspense fallback={<PaymentResultSkeleton />}>
        <PaymentResultLayout routeHint="fail" />
      </React.Suspense>
    </ProtectedRoute>
  );
}
