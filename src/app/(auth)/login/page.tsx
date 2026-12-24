import type { Metadata } from "next";

import { AuthLayout } from "@/features/auth/components/auth-layout";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your CareSync account to manage appointments, consultations, and specialist care.",
  alternates: {
    canonical: "/login",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <AuthLayout
      visual={{
        imageSrc: "/images/auth/login-clinic.jpg",
        imageAlt:
          "CareSync medical specialist reviewing patient appointment schedule on a tablet in a modern clinic",
        heading: "Your healthcare journey, all in one place.",
        description:
          "Find trusted specialists, manage appointments, and stay connected with your healthcare providers.",
        caption: "Secure, cookie-backed session access across your CareSync portal.",
      }}
      title="Welcome back"
      description="Sign in to manage your appointments and continue your healthcare journey."
    >
      <LoginForm />
    </AuthLayout>
  );
}
