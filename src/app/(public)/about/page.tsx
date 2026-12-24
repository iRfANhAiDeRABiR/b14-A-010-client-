import type { Metadata } from "next";

import { AboutCta } from "@/components/about/about-cta";
import { AboutHero } from "@/components/about/about-hero";
import { AdvisoryTeam } from "@/components/about/advisory-team";
import { ClinicalStandards } from "@/components/about/clinical-standards";
import { MissionVision } from "@/components/about/mission-vision";
import { PartnerCenters } from "@/components/about/partner-centers";

export const metadata: Metadata = {
  title: {
    absolute: "About CareSync — Connecting Patients and Medical Specialists",
  },
  description:
    "Learn about CareSync's mission, healthcare platform, specialist verification process, partner medical centers, and approach to accessible digital care.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About CareSync — Connecting Patients and Medical Specialists",
    description:
      "Learn about CareSync's mission, healthcare platform, specialist verification process, partner medical centers, and approach to accessible digital care.",
    url: "/about",
    type: "website",
    images: [
      {
        url: "/images/about/about-team.jpg",
        alt: "CareSync healthcare professionals team",
      },
    ],
  },
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <MissionVision />
      <AdvisoryTeam />
      <PartnerCenters />
      <ClinicalStandards />
      <AboutCta />
    </>
  );
}
