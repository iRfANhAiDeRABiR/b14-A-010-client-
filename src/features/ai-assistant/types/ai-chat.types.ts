import type { ConsultationMode } from "@/types";
import type { ApiResponse } from "@/types";

export type ChatMessageRole = "user" | "assistant" | "system";

export type ChatMessageStatus =
  | "sending"
  | "completed"
  | "failed"
  | "cancelled";

export type AIUrgencyLevel =
  | "routine"
  | "prompt"
  | "urgent"
  | "emergency"
  | "unknown";

export type ChatLanguage = "en" | "bn";

export interface RecommendedDepartment {
  id: string;
  name: string;
  slug: string;
  reason: string;
  icon?: string | null;
}

export interface RecommendedDoctor {
  id: string;
  fullName: string;
  professionalTitle?: string | null;
  profileImage?: string | null;
  department: {
    id: string;
    name: string;
    slug: string;
  };
  experience: number;
  clinic: {
    id: string;
    name: string;
    city: string;
  };
  consultationFee: number | null;
  consultationModes: ConsultationMode[];
  averageRating: number | null;
  totalReviews: number;
  isVerified: boolean;
  nextAvailableSlot?: string | null;
  availableSlotCount?: number;
  hasAvailableSlots?: boolean;
}

export interface AIChatHistoryEntry {
  role: "user" | "assistant";
  content: string;
}

export interface AIChatRequest {
  message: string;
  conversationId?: string;
  history?: AIChatHistoryEntry[];
  language?: ChatLanguage;
}

export interface AIChatResponseData {
  conversationId?: string;
  messageId?: string;
  reply: string;
  urgency: AIUrgencyLevel;
  safetyGuidance?: string | null;
  recommendedDepartment?: RecommendedDepartment | null;
  recommendedDoctors?: RecommendedDoctor[];
  followUpQuestions?: string[];
  disclaimer?: string | null;
  createdAt?: string;
  isDemoPreview?: boolean;
}

export type AIChatResponse = ApiResponse<AIChatResponseData>;

export interface ChatRequestError {
  status: number;
  code?: string;
  message: string;
  retryAfterSeconds?: number;
  canRetry: boolean;
}

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  createdAt: string;
  status: ChatMessageStatus;
  urgency?: AIUrgencyLevel;
  safetyGuidance?: string | null;
  recommendedDepartment?: RecommendedDepartment | null;
  recommendedDoctors?: RecommendedDoctor[];
  followUpQuestions?: string[];
  disclaimer?: string | null;
  error?: ChatRequestError | null;
  retryForText?: string | null;
  isDemoPreview?: boolean;
}
