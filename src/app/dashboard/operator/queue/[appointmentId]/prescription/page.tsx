import type { Metadata } from "next";

import { DedicatedPrescriptionWorkspace } from "@/features/prescriptions/components/dedicated-prescription-workspace";

export const metadata: Metadata = {
  title: "Digital Prescription Editor",
  description:
    "Create, preview, and issue CareSync digital prescriptions for authorized consultations.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OperatorPrescriptionEditorPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = await params;
  const decodedId = decodeURIComponent(appointmentId);

  return <DedicatedPrescriptionWorkspace appointmentId={decodedId} />;
}
