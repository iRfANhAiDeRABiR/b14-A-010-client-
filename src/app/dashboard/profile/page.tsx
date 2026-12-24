import type { Metadata } from "next";

import { ProfileView } from "@/features/profile/components/profile-view";

export const metadata: Metadata = {
  title: "My Profile",
  description:
    "Manage your CareSync personal information, contact number, biography, and profile photo.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardProfilePage() {
  return <ProfileView />;
}
