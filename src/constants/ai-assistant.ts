import {
  BANGLADESH_EMERGENCY_SERVICE,
  BANGLADESH_HEALTH_HELPLINE,
} from "@/constants/contact";
import type { ChatLanguage } from "@/features/ai-assistant/types/ai-chat.types";

export const AI_CHAT_MAX_MESSAGE_LENGTH = 2000;
export const AI_CHAT_MAX_HISTORY_MESSAGES = 10;
export const AI_CHAT_REQUEST_TIMEOUT_MS = 30_000;

export const AI_CHAT_LANGUAGE_OPTIONS: readonly {
  value: ChatLanguage;
  label: string;
  nativeLabel: string;
}[] = [
  { value: "en", label: "English", nativeLabel: "English" },
  { value: "bn", label: "Bangla", nativeLabel: "বাংলা" },
] as const;

export type StarterIconKey =
  | "brain"
  | "heart-pulse"
  | "bone"
  | "baby"
  | "stethoscope"
  | "calendar-days";

export interface AIConversationStarter {
  id: string;
  icon: StarterIconKey;
  title: string;
  subtitle: string;
  prompt: string;
}

export const AI_CONVERSATION_STARTERS: readonly AIConversationStarter[] = [
  {
    id: "starter-headaches",
    icon: "brain",
    title: "Frequent headaches",
    subtitle: "Prepare neurology discussion points",
    prompt:
      "I have been experiencing frequent headaches. What information should I discuss with a healthcare professional?",
  },
  {
    id: "starter-heart",
    icon: "heart-pulse",
    title: "Heart health questions",
    subtitle: "Explore cardiac care specialties",
    prompt:
      "I would like to understand which medical department handles heart-related concerns.",
  },
  {
    id: "starter-joint",
    icon: "bone",
    title: "Joint and knee concerns",
    subtitle: "Identify orthopedic care paths",
    prompt:
      "Which type of specialist can help me evaluate ongoing knee discomfort?",
  },
  {
    id: "starter-child",
    icon: "baby",
    title: "Child healthcare",
    subtitle: "Pediatric consultation overview",
    prompt:
      "Which department should I explore for a child's general healthcare consultation?",
  },
  {
    id: "starter-specialist",
    icon: "stethoscope",
    title: "Find a specialist",
    subtitle: "Match symptoms to a department",
    prompt:
      "Can you help me identify the right medical department for my concern?",
  },
  {
    id: "starter-booking",
    icon: "calendar-days",
    title: "Book a consultation",
    subtitle: "Learn CareSync booking steps",
    prompt:
      "How can I find an available doctor and book a consultation through CareSync?",
  },
] as const;

export const AI_HEALTH_DISCLAIMER_COPY = {
  shortTitle: "Medical Information Notice",
  concise:
    "CareSync AI provides general health information and specialist guidance. It cannot diagnose medical conditions or replace advice from a qualified healthcare professional.",
  privacyReminder:
    "Avoid sharing passwords, payment details, or unnecessary personal identification details. Messages are processed through an AI service.",
  emergencyHeading: "Seek Immediate Emergency Care",
  emergencySummary:
    "This may require immediate medical attention. Contact your local emergency services or go to the nearest emergency department immediately. Do not wait for an AI response or a routine appointment.",
  urgentSummary:
    "Your message mentions symptoms that may need prompt in-person medical evaluation. If symptoms worsen or feel severe, contact emergency medical services right away.",
  limitations: [
    "CareSync AI is an automated informational tool, not a licensed physician.",
    "It cannot confirm diagnoses, prescribe medications, adjust dosages, or interpret laboratory tests.",
    "For acute chest pain, difficulty breathing, severe bleeding, stroke symptoms, or loss of consciousness, seek urgent emergency care immediately.",
    "All appointment bookings and medical advice must come from verified CareSync healthcare professionals.",
  ],
  verifiedEmergencyServices: [
    BANGLADESH_EMERGENCY_SERVICE,
    BANGLADESH_HEALTH_HELPLINE,
  ],
} as const;
