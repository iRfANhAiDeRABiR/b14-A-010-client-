import { Suspense } from "react";
import type { Metadata } from "next";

import { PUBLIC_ROUTES } from "@/constants/routes";
import { DoctorsCatalog } from "@/features/doctors/components/doctors-catalog";
import DoctorsLoading from "@/app/(public)/doctors/loading";

export const metadata: Metadata = {
  title: "Find Doctors & Medical Specialists",
  description:
    "Search medical specialists by department, location and consultation fee. Compare doctor profiles and discover available appointments through CareSync.",
  alternates: {
    canonical: PUBLIC_ROUTES.DOCTORS,
  },
  openGraph: {
    title: "Find Doctors & Medical Specialists | CareSync",
    description:
      "Search medical specialists by department, location and consultation fee. Compare doctor profiles and discover available appointments through CareSync.",
    url: PUBLIC_ROUTES.DOCTORS,
    type: "website",
  },
};

export default function DoctorsPage() {
  return (
    <Suspense fallback={<DoctorsLoading />}>
      <DoctorsCatalog />
    </Suspense>
  );
}
