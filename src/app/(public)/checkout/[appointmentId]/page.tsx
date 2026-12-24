import type { Metadata } from "next";

import { BookingAccessRestricted } from "@/features/appointments/components/booking-access-restricted";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { CheckoutContainer } from "@/features/payments/components/checkout-container";
import { CheckoutSkeleton } from "@/features/payments/components/checkout-skeleton";

export const metadata: Metadata = {
  title: "Complete Payment",
  description:
    "Review your CareSync appointment reservation and continue to secure SSLCommerz Sandbox checkout.",
  robots: {
    index: false,
    follow: false,
  },
};

interface CheckoutPageProps {
  params: Promise<{ appointmentId: string }>;
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { appointmentId } = await params;

  // Strictly ignore any query-param amount/price manipulation
  return (
    <ProtectedRoute
      allowedRoles={["patient"]}
      loadingFallback={<CheckoutSkeleton />}
      unauthorizedFallback={<BookingAccessRestricted />}
    >
      <CheckoutContainer appointmentId={decodeURIComponent(appointmentId)} />
    </ProtectedRoute>
  );
}
