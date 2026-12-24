import type { AppointmentStatus } from "@/types";

export type WorkflowStepIconKey =
  | "search"
  | "calendar"
  | "credit-card"
  | "video";

export interface BookingWorkflowStep {
  number: string;
  title: string;
  icon: WorkflowStepIconKey;
  shortDescription: string;
  detailedSummary: string;
  highlights: readonly string[];
  ctaLabel?: string;
  ctaHref?: string;
}

export const BOOKING_WORKFLOW_STEPS: readonly BookingWorkflowStep[] = [
  {
    number: "01",
    title: "Find Doctor",
    icon: "search",
    shortDescription:
      "Explore verified medical specialists by department, location, experience, and consultation fee.",
    detailedSummary:
      "Start by browsing specialists across clinical departments or filtering directly by city, consultation fee, and medical condition.",
    highlights: [
      "Search by specialist name, department, or health topic",
      "Filter doctors by city, experience, and consultation fee",
      "Review verified credentials, qualifications, and patient feedback",
      "Compare online and in-person consultation options up front",
    ],
    ctaLabel: "Browse Specialists",
    ctaHref: "/doctors",
  },
  {
    number: "02",
    title: "Pick Slot",
    icon: "calendar",
    shortDescription:
      "Choose an available appointment date, time, and consultation method that fits your schedule.",
    detailedSummary:
      "Inspect real-time schedules defined directly by verified specialists and select an open date, time window, and visit format.",
    highlights: [
      "View currently open dates and time slots set by the specialist",
      "Choose between Online or In-Person consultation slots",
      "Slot collision protection ensures only open times can be reserved",
      "Review full appointment details and clinic location before checkout",
    ],
  },
  {
    number: "03",
    title: "Instant Payment",
    icon: "credit-card",
    shortDescription:
      "Complete your payment through the secure checkout process and receive appointment confirmation after verification.",
    detailedSummary:
      "Proceed through integrated checkout verification (SSLCommerz sandbox in this environment) to confirm your reservation and generate your receipt.",
    highlights: [
      "Review the exact consultation fee breakdown before paying",
      "Complete payment through the configured gateway sandbox flow",
      "Receive confirmed booking status after backend verification",
      "Access transaction records and downloadable PDF receipts",
    ],
  },
  {
    number: "04",
    title: "Get Consultation",
    icon: "video",
    shortDescription:
      "Meet your doctor online or visit the clinic and access your consultation records through your dashboard.",
    detailedSummary:
      "Attend your scheduled visit with clear preparation details and keep all follow-up records neatly organized inside your CareSync account.",
    highlights: [
      "Visit the clinic for in-person appointments or join eligible online visits",
      "Track consultation progress from Pending to Completed",
      "Access doctor-issued digital prescriptions and downloadable notes",
      "Share verified feedback after your consultation is complete",
    ],
  },
] as const;

export interface ConsultationModeGuide {
  id: "online" | "in-person";
  title: string;
  subtitle: string;
  steps: readonly string[];
}

export const CONSULTATION_MODE_GUIDES: readonly ConsultationModeGuide[] = [
  {
    id: "online",
    title: "Online Consultation",
    subtitle: "Remote specialist guidance from home or work",
    steps: [
      "Select an available Online consultation slot on the specialist's profile",
      "Complete appointment checkout and wait for payment confirmation",
      "Check your confirmed appointment details in your Patient Dashboard",
      "Use the authorized consultation details provided for your scheduled time",
      "Download your digital prescription and consultation notes afterward",
    ],
  },
  {
    id: "in-person",
    title: "In-Person Consultation",
    subtitle: "Scheduled clinic visits with clear location and timing",
    steps: [
      "Select an available In-Person slot with your chosen medical specialist",
      "Verify the clinic affiliation, city, and scheduled appointment window",
      "Complete checkout to lock in your confirmed reservation",
      "Arrive at the listed medical center at your confirmed appointment time",
      "Review your receipt, prescription, and consultation notes in CareSync",
    ],
  },
] as const;

export interface AppointmentStatusExplanation {
  status: AppointmentStatus;
  description: string;
}

export const APPOINTMENT_STATUS_EXPLANATIONS: readonly AppointmentStatusExplanation[] =
  [
    {
      status: "Pending",
      description:
        "A reservation has been initiated and is awaiting successful payment confirmation.",
    },
    {
      status: "Confirmed",
      description:
        "Payment has been verified and the appointment slot is reserved with your specialist.",
    },
    {
      status: "Completed",
      description:
        "The scheduled consultation has been completed and records are available in your dashboard.",
    },
    {
      status: "Cancelled",
      description:
        "An eligible pending reservation was cancelled prior to confirmation.",
    },
  ] as const;

export const DASHBOARD_CAPABILITIES = [
  "View upcoming and completed consultations in one timeline",
  "Cancel eligible pending appointments with live status updates",
  "Review payment history and download PDF consultation invoices",
  "Access doctor-issued digital prescriptions and downloadable notes",
  "Bookmark preferred specialists in your Saved Specialists list",
] as const;

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const HOW_IT_WORKS_FAQS: readonly FaqItem[] = [
  {
    id: "faq-book",
    question: "How do I book an appointment?",
    answer:
      "Search for a specialist by department, name, or city, open their profile to pick an available Online or In-Person time slot, and complete the checkout flow. Once backend payment verification finishes, your appointment moves to Confirmed in your dashboard.",
  },
  {
    id: "faq-location",
    question: "Can I search for doctors by location?",
    answer:
      "Yes. You can filter specialists by city from the homepage search bar or the specialist directory, and combine location filters with department and consultation fee preferences.",
  },
  {
    id: "faq-verified",
    question: "How do I know whether a doctor is verified?",
    answer:
      "Specialists who have completed credential submission and received administrator approval display a Verified badge on their profile card and details page.",
  },
  {
    id: "faq-modes",
    question:
      "What is the difference between online and in-person consultations?",
    answer:
      "In-person appointments take place at the specialist's listed clinic or medical center. Online appointments let you consult remotely using the authorized details listed on your confirmed booking once payment is verified.",
  },
  {
    id: "faq-cancel",
    question: "Can I cancel an appointment?",
    answer:
      "Patients can cancel eligible pending appointments directly from the My Appointments page in their dashboard. Available actions depend on the current appointment and payment status.",
  },
  {
    id: "faq-receipt",
    question: "Where can I download my payment receipt?",
    answer:
      "All completed transactions appear in the Payment History section of your Patient Dashboard, where you can review transaction records and download PDF consultation invoices.",
  },
  {
    id: "faq-prescription",
    question: "How do I access my prescription?",
    answer:
      "After your specialist completes a consultation and issues a digital prescription or consultation notes, those documents become available inside your appointment record in the Patient Dashboard.",
  },
  {
    id: "faq-ai",
    question: "Can the AI Health Assistant replace a doctor?",
    answer:
      "No. The CareSync AI Health Assistant provides general informational triage guidance to help you explore relevant medical departments and specialists. It does not replace professional medical advice, diagnosis, or emergency care.",
  },
] as const;
