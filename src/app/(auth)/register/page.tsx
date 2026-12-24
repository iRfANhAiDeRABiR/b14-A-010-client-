import type { Metadata } from "next";

import { AuthLayout } from "@/features/auth/components/auth-layout";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Join CareSync as a patient or medical specialist to book consultations and manage appointments.",
  alternates: {
    canonical: "/register",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterPage() {
  return (
    <AuthLayout
      visual={{
        imageSrc: "/images/auth/register-clinic.jpg",
        imageAlt:
          "Medical specialist consulting warmly with a patient in a bright modern CareSync clinic",
        heading: "Better care starts with a connection.",
        description:
          "Join CareSync to discover specialists, book consultations, and manage your healthcare with confidence.",
        caption:
          "Verified specialist onboarding and streamlined patient scheduling.",
      }}
      title="Create your CareSync account"
      description="Choose how you want to use CareSync and get started in a few steps."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
