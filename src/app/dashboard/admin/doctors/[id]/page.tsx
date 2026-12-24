import type { Metadata } from "next";

import { DoctorApplicationDetails } from "@/features/admin/components/doctors/doctor-application-details";

export const metadata: Metadata = {
  title: "Doctor Application Review",
  description:
    "Inspect medical registration records, uploaded credentials, and clinical approval controls.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminDoctorApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DoctorApplicationDetails doctorId={id} />;
}
