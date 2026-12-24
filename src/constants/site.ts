import { publicEnv } from "@/lib/env";

export const SITE_CONFIG = {
  name: "CareSync",
  shortName: "CareSync",
  tagline: "Next-Gen Telehealth & Specialist Care Booking Platform",
  defaultTitle: "CareSync — Find Specialists & Book Healthcare Appointments",
  titleTemplate: "%s | CareSync",
  description:
    "Discover verified medical specialists, book online or in-person consultations, and manage your healthcare appointments with CareSync.",
  locale: "en-BD",
  language: "en",
  currency: "BDT",
  currencySymbol: "৳",
  timezone: "Asia/Dhaka",
  appUrl: publicEnv.appUrl,
  supportEmail: "support@caresync.health",
  medicalDisclaimer:
    "CareSync provides healthcare appointment booking and general health information. Information provided through this platform, including AI-assisted guidance, does not replace professional medical advice, diagnosis or treatment. For medical emergencies, contact your local emergency services.",
} as const;
