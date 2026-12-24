import type { Metadata } from "next";
import * as React from "react";

import { BookingAccessRestricted } from "@/features/appointments/components/booking-access-restricted";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { PaymentResultSkeleton } from "@/features/payments/components/checkout-skeleton";
import { PaymentResultLayout } from "@/features/payments/components/payment-result-layout";

export const metadata: Metadata = {
  title: "Payment Status",
  description:
    "Verify your CareSync appointment payment confirmation status.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PaymentSuccessPage() {
  return (
    <ProtectedRoute
      allowedRoles={["patient"]}
      loadingFallback={<PaymentResultSkeleton />}
      unauthorizedFallback={<BookingAccessRestricted />}
    >
      <React.Suspense fallback={<PaymentResultSkeleton />}>
        <PaymentResultLayout routeHint="success" />
      </React.Suspense>
    </ProtectedRoute>
  );
}
