import type { Metadata } from "next";

import { BookingAccessRestricted } from "@/features/appointments/components/booking-access-restricted";
import { BookingContainer } from "@/features/appointments/components/booking-container";
import { BookingSkeleton } from "@/features/appointments/components/booking-skeleton";
import { ProtectedRoute } from "@/features/auth/components/protected-route";

export const metadata: Metadata = {
  title: "Book Appointment",
  description:
    "Select an available consultation time and reserve your medical appointment on CareSync.",
  robots: {
    index: false,
    follow: false,
  },
};

interface BookDoctorPageProps {
  params: Promise<{ doctorId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BookDoctorPage({
  params,
  searchParams,
}: BookDoctorPageProps) {
  const { doctorId } = await params;
  const resolvedSearchParams = await searchParams;
  const rawSlotId = resolvedSearchParams.slotId;
  const initialSlotId =
    typeof rawSlotId === "string"
      ? rawSlotId.trim() || null
      : Array.isArray(rawSlotId)
        ? (rawSlotId[0]?.trim() || null)
        : null;

  // Strictly ignore any untrusted fee, amount, price, or role query parameters in the URL
  return (
    <ProtectedRoute
      allowedRoles={["patient"]}
      loadingFallback={<BookingSkeleton />}
      unauthorizedFallback={<BookingAccessRestricted />}
    >
      <BookingContainer
        doctorId={decodeURIComponent(doctorId)}
        initialSlotId={initialSlotId}
      />
    </ProtectedRoute>
  );
}
