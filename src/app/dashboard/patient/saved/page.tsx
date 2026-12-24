import type { Metadata } from "next";

import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { SavedDoctorsGrid } from "@/features/saved-specialists/components/saved-doctors-grid";

export const metadata: Metadata = {
  title: "Saved Specialists",
  description:
    "View and manage your saved CareSync medical specialists for faster appointment booking.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PatientSavedSpecialistsPage() {
  return (
    <ProtectedRoute allowedRoles={["patient"]}>
      <SavedDoctorsGrid />
    </ProtectedRoute>
  );
}
