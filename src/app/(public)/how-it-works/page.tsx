import type { Metadata } from "next";

import { FinalCta } from "@/components/home/final-cta";
import { AppointmentManagement } from "@/components/how-it-works/appointment-management";
import { ConsultationModes } from "@/components/how-it-works/consultation-modes";
import { FrequentlyAskedQuestions } from "@/components/how-it-works/frequently-asked-questions";
import { ProcessHero } from "@/components/how-it-works/process-hero";
import { ProcessTimeline } from "@/components/how-it-works/process-timeline";

export const metadata: Metadata = {
  title: {
    absolute: "How CareSync Works — Find Doctors and Book Appointments",
  },
  description:
    "Learn how to discover medical specialists, choose appointment slots, complete payments, and manage consultations with CareSync.",
  alternates: {
    canonical: "/how-it-works",
  },
  openGraph: {
    title: "How CareSync Works — Find Doctors and Book Appointments",
    description:
      "Learn how to discover medical specialists, choose appointment slots, complete payments, and manage consultations with CareSync.",
    url: "/how-it-works",
    type: "website",
    images: [
      {
        url: "/images/healthcare/telehealth-consult.jpg",
        alt: "CareSync clinician conducting an online consultation",
      },
    ],
  },
};

export default function HowItWorksPage() {
  return (
    <>
      <ProcessHero />
      <ProcessTimeline />
      <ConsultationModes />
      <AppointmentManagement />
      <FrequentlyAskedQuestions />
      <FinalCta />
    </>
  );
}
