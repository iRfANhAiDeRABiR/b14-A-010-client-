import type { Metadata } from "next";

import { ConsultationWorkspace } from "@/features/consultations/components/consultation-workspace";

export const metadata: Metadata = {
  title: "Consultation Workspace",
  description:
    "Review patient intake information, record attendance, update consultation progress, issue digital prescriptions, and attach consultation notes.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OperatorConsultationDetailPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = await params;
  const decodedId = decodeURIComponent(appointmentId);

  return <ConsultationWorkspace appointmentId={decodedId} />;
}
