import * as React from "react";

import { GuestRoute } from "@/features/auth/components/guest-route";

export default function AuthGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <GuestRoute>{children}</GuestRoute>;
}
