import type { PartnerClinicSummary } from "@/features/homepage/types/homepage.types";

export const ABOUT_NARRATIVE = {
  storyParagraphs: [
    "Finding the right medical specialist often means navigating fragmented clinic listings, uncertain appointment schedules, and unclear consultation fees across multiple channels.",
    "CareSync was designed to organize specialist discovery, transparent scheduling, secure checkout verification, and follow-up consultation records into a single calm, structured digital healthcare platform.",
    "Whether a patient needs an in-person clinic visit or an online consultation, CareSync connects patients, verified doctors, and healthcare facilities around clear information and predictable booking workflows.",
  ],
  mission:
    "To make specialist healthcare more accessible by helping patients discover verified medical professionals, understand real appointment availability, and manage consultations through a clear digital experience.",
  vision:
    "To create a connected healthcare experience where patients, specialists, and clinics can coordinate appointments, consultations, and medical records with greater clarity and confidence.",
} as const;

export type CoreValueIconKey =
  | "heart"
  | "eye"
  | "shield-check"
  | "lock"
  | "accessibility"
  | "sparkles";

export interface CoreValueItem {
  title: string;
  description: string;
  icon: CoreValueIconKey;
}

export const CORE_VALUES: readonly CoreValueItem[] = [
  {
    title: "Patient-Centered Care",
    description:
      "Focus on clear information, calm interfaces, and convenient appointment management from discovery through follow-up.",
    icon: "heart",
  },
  {
    title: "Transparency",
    description:
      "Present specialist qualifications, clinic affiliations, consultation fees, and slot availability clearly before booking.",
    icon: "eye",
  },
  {
    title: "Professional Integrity",
    description:
      "Support structured medical license submission and administrator review workflows before listings receive verified status.",
    icon: "shield-check",
  },
  {
    title: "Privacy and Responsibility",
    description:
      "Enforce role-based access controls and HttpOnly session handling around personal appointments and consultation records.",
    icon: "lock",
  },
  {
    title: "Accessibility",
    description:
      "Build responsive, keyboard-navigable interfaces with clear contrast and readable typography across mobile and desktop devices.",
    icon: "accessibility",
  },
  {
    title: "Continuous Improvement",
    description:
      "Use verified post-consultation patient feedback and platform analytics to refine scheduling reliability.",
    icon: "sparkles",
  },
] as const;

export interface AdvisoryRoleProfile {
  id: string;
  roleTitle: string;
  focusArea: string;
  monogram: string;
  biography: string;
}

/**
 * Role-based clinical governance advisory framework.
 * Represents intended advisory roles without falsely attributing real clinicians
 * or presenting stock photography subjects as CareSync employees.
 */
export const ADVISORY_TEAM_ROLES: readonly AdvisoryRoleProfile[] = [
  {
    id: "advisor-clinical",
    roleTitle: "Clinical Advisor",
    focusArea: "Medical Verification & Triage Safety",
    monogram: "CA",
    biography:
      "Guides specialist credential verification criteria, department taxonomy, and clear clinical safety boundaries for AI-assisted triage.",
  },
  {
    id: "advisor-patient-experience",
    roleTitle: "Patient Experience Advisor",
    focusArea: "Accessible Booking & Patient Journeys",
    monogram: "PE",
    biography:
      "Shapes appointment discovery, transparent fee presentation, and readable consultation summaries for patients and caregivers.",
  },
  {
    id: "advisor-operations",
    roleTitle: "Healthcare Operations Advisor",
    focusArea: "Clinic Scheduling & Queue Workflows",
    monogram: "HO",
    biography:
      "Advises on slot collision prevention, doctor schedule management, attendance tracking, and multi-clinic operational workflows.",
  },
  {
    id: "advisor-digital-health",
    roleTitle: "Digital Health Advisor",
    focusArea: "Telehealth Standards & Data Governance",
    monogram: "DH",
    biography:
      "Oversees role-based access design, digital prescription structure, and responsible patient-provider communication patterns.",
  },
] as const;

/**
 * Illustrative facility archetypes shown alongside the live /clinics directory.
 * Clearly labeled as illustrative overview categories rather than confirmed partner claims.
 */
export const ILLUSTRATIVE_PARTNER_CENTERS: readonly PartnerClinicSummary[] = [
  {
    id: "illustrative-specialist-clinic",
    name: "CareSync Partner Specialist Clinics",
    category: "Specialist Clinic",
    city: "Dhaka & Regional Hubs",
    departments: ["Cardiology", "Dermatology", "Pediatrics"],
    summary:
      "Outpatient specialist chambers offering scheduled consultations and clear slot availability.",
    image: "/images/about/about-consultation.jpg",
    isIllustrative: true,
  },
  {
    id: "illustrative-diagnostic-center",
    name: "Partner Diagnostic & Imaging Centers",
    category: "Diagnostic Center",
    city: "Multi-City Network",
    departments: ["Neurology", "Orthopedics", "General Medicine"],
    summary:
      "Modern clinical diagnostics and specialist referral facilities supporting structured follow-up care.",
    image: "/images/about/clinic-1.jpg",
    isIllustrative: true,
  },
  {
    id: "illustrative-telehealth",
    name: "CareSync Telehealth Providers",
    category: "Telehealth Provider",
    city: "Nationwide Online Access",
    departments: ["General Medicine", "Dermatology", "Pediatrics"],
    summary:
      "Verified specialists offering remote online consultations with digital prescriptions and notes.",
    image: "/images/healthcare/telehealth-consult.jpg",
    isIllustrative: true,
  },
] as const;

export interface ClinicalStandardItem {
  number: string;
  title: string;
  description: string;
}

export const CORE_CLINICAL_STANDARDS: readonly ClinicalStandardItem[] = [
  {
    number: "01",
    title: "Professional Verification",
    description:
      "Doctor accounts submit professional details and medical license credentials for administrator review before earning a Verified specialist badge.",
  },
  {
    number: "02",
    title: "Appointment Accuracy",
    description:
      "Consultation schedules are defined directly by specialists, with backend double-booking checks preventing conflicting confirmed reservations.",
  },
  {
    number: "03",
    title: "Transparent Consultation Fees",
    description:
      "Consultation fees in BDT are displayed on specialist profiles and booking summaries prior to checkout so patients know costs up front.",
  },
  {
    number: "04",
    title: "Responsible Information Access",
    description:
      "Role-based JWT authorization separates Patient, Doctor/Operator, and Admin dashboards so appointment and prescription records stay scoped to authorized users.",
  },
  {
    number: "05",
    title: "Payment Verification",
    description:
      "Paid appointment confirmations rely on backend payment verification and store auditable transaction records with downloadable receipts.",
  },
  {
    number: "06",
    title: "Responsible AI Assistance",
    description:
      "The CareSync AI Health Assistant provides general informational triage guidance with explicit disclaimers that it does not replace qualified clinicians.",
  },
  {
    number: "07",
    title: "Verified Patient Feedback",
    description:
      "Eligible patients can submit feedback after completed consultations, helping future visitors evaluate specialist care with real platform data.",
  },
] as const;
