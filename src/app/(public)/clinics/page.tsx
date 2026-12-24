import { Suspense } from "react";
import type { Metadata } from "next";

import ClinicsLoading from "@/app/(public)/clinics/loading";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ClinicDirectory } from "@/features/clinics/components/clinic-directory";

export const metadata: Metadata = {
  title: "Clinics & Medical Departments",
  description:
    "Explore partner medical centers, diagnostic clinics, and clinical departments on CareSync to find verified specialists near you.",
  alternates: {
    canonical: PUBLIC_ROUTES.CLINICS,
  },
  openGraph: {
    title: "Clinics & Medical Departments | CareSync",
    description:
      "Explore partner medical centers, diagnostic clinics, and clinical departments on CareSync to find verified specialists near you.",
    url: PUBLIC_ROUTES.CLINICS,
    type: "website",
  },
};

export default function ClinicsPage() {
  return (
    <Suspense fallback={<ClinicsLoading />}>
      <ClinicDirectory />
    </Suspense>
  );
}
