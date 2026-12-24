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
    "CareSync provides appointment booking and AI-assisted triage guidance for informational support only and does not replace professional medical diagnosis or emergency care.",
} as const;
