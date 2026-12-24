import type { Metadata } from "next";

import { AppointmentDetails } from "@/features/appointments/components/appointment-details";

export const metadata: Metadata = {
  title: "Appointment Details",
  description:
    "View consultation timeline, join online visits, download digital prescriptions, and rate completed visits.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PatientAppointmentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  return <AppointmentDetails appointmentId={decodedId} />;
}
