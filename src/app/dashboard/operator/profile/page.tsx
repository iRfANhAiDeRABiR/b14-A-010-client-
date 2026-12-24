import type { Metadata } from "next";

import { ProfessionalProfile } from "@/features/operator/components/professional-profile";

export const metadata: Metadata = {
  title: "Professional Profile & Verification",
  description:
    "Submit your medical qualifications, clinic details, and protected registration credentials for CareSync verification.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OperatorProfessionalProfilePage() {
  return <ProfessionalProfile />;
}
