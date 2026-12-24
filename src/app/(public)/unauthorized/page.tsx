import type { Metadata } from "next";

import { UnauthorizedAccess } from "@/features/auth/components/unauthorized-access";

export const metadata: Metadata = {
  title: "Access Restricted",
  description:
    "Authorization notice for restricted CareSync workspace routes.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function UnauthorizedPage() {
  return <UnauthorizedAccess />;
}
