import type { Metadata } from "next";

import {
  AiAssistantPromo,
  DepartmentSection,
  FeaturedDoctors,
  FinalCta,
  HeroSection,
  HowItWorksSection,
  TestimonialsSection,
  TrustMetrics,
} from "@/components/home";

export const metadata: Metadata = {
  title: {
    absolute: "CareSync — Find Doctors & Book Medical Appointments",
  },
  description:
    "Discover verified medical specialists, compare consultation fees, explore available appointment slots, and book online or in-person healthcare appointments with CareSync.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "CareSync — Find Doctors & Book Medical Appointments",
    description:
      "Discover verified medical specialists, compare consultation fees, explore available appointment slots, and book online or in-person healthcare appointments with CareSync.",
    url: "/",
    type: "website",
    images: [
      {
        url: "/images/hero/hero-healthcare.jpg",
        alt: "CareSync modern medical stethoscope and digital telehealth ECG tablet",
      },
    ],
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedDoctors limit={4} />
      <DepartmentSection />
      <HowItWorksSection />
      <TrustMetrics />
      <TestimonialsSection />
      <AiAssistantPromo />
      <FinalCta />
    </>
  );
}
