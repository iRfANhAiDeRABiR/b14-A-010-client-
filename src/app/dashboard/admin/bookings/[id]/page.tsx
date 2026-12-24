import type { Metadata } from "next";

import { AdminAppointmentDetailsView } from "@/features/admin/components/bookings/admin-appointment-details";

export const metadata: Metadata = {
  title: "Appointment Details",
  description:
    "Inspect administrative booking metadata, specialist assignment, and payment verification state.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminBookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminAppointmentDetailsView appointmentId={id} />;
}
