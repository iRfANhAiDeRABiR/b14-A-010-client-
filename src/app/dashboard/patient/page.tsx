import type { Metadata } from "next";

import { PatientOverview } from "@/components/dashboard/overview/patient-overview";

export const metadata: Metadata = {
  title: "Patient Overview",
  description:
    "CareSync Patient Dashboard for saved specialists, appointments, and profile management.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PatientDashboardPage() {
  return <PatientOverview />;
}
