import type { Metadata } from "next";

import { BookingAccessRestricted } from "@/features/appointments/components/booking-access-restricted";
import { BookingRecoveryView } from "@/features/appointments/components/booking-recovery-view";
import { BookingSkeleton } from "@/features/appointments/components/booking-skeleton";
import { ProtectedRoute } from "@/features/auth/components/protected-route";

export const metadata: Metadata = {
  title: "Appointment Reservation",
  description:
    "View your CareSync appointment reservation status, hold countdown, and payment preparation.",
  robots: {
    index: false,
    follow: false,
  },
};

interface BookingConfirmationPageProps {
  params: Promise<{ appointmentId: string }>;
}

export default async function BookingConfirmationPage({
  params,
}: BookingConfirmationPageProps) {
  const { appointmentId } = await params;

  return (
    <ProtectedRoute
      allowedRoles={["patient"]}
      loadingFallback={<BookingSkeleton />}
      unauthorizedFallback={<BookingAccessRestricted />}
    >
      <BookingRecoveryView appointmentId={decodeURIComponent(appointmentId)} />
    </ProtectedRoute>
  );
}
