import { z } from "zod";

import {
  AI_CHAT_MAX_HISTORY_MESSAGES,
  AI_CHAT_MAX_MESSAGE_LENGTH,
} from "@/constants/ai-assistant";
import type {
  AIChatResponseData,
  AIUrgencyLevel,
  RecommendedDepartment,
  RecommendedDoctor,
} from "@/features/ai-assistant/types/ai-chat.types";

const SAFE_SLUG_OR_ID_REGEX = /^[a-zA-Z0-9_-]{1,120}$/;

function isSafeInternalId(value: string): boolean {
  return SAFE_SLUG_OR_ID_REGEX.test(value.trim());
}

function isSafeOptionalUrl(value: string | null | undefined): boolean {
  if (!value || !value.trim()) {
    return true;
  }
  const trimmed = value.trim();
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const aiChatLanguageSchema = z.enum(["en", "bn"]);

export const aiChatRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please enter a health question before sending.")
    .max(
      AI_CHAT_MAX_MESSAGE_LENGTH,
      `Message cannot exceed ${AI_CHAT_MAX_MESSAGE_LENGTH} characters.`
    ),
  conversationId: z
    .string()
    .trim()
    .max(120)
    .optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(AI_CHAT_MAX_MESSAGE_LENGTH),
      })
    )
    .max(AI_CHAT_MAX_HISTORY_MESSAGES)
    .optional(),
  language: aiChatLanguageSchema.optional(),
});

const rawRecommendedDepartmentSchema = z.object({
  id: z.string().trim().min(1).refine(isSafeInternalId),
  name: z.string().trim().min(1).max(100),
  slug: z.string().trim().min(1).refine(isSafeInternalId),
  reason: z.string().trim().min(1).max(500),
  icon: z.string().trim().max(60).nullable().optional(),
});

const rawRecommendedDoctorSchema = z.object({
  id: z.string().trim().min(1).refine(isSafeInternalId),
  fullName: z.string().trim().min(2).max(140),
  professionalTitle: z.string().trim().max(140).nullable().optional(),
  profileImage: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((val) => (isSafeOptionalUrl(val) ? val : null)),
  department: z.object({
    id: z.string().trim().min(1).refine(isSafeInternalId),
    name: z.string().trim().min(1).max(100),
    slug: z.string().trim().min(1).refine(isSafeInternalId),
  }),
  experience: z.number().finite().min(0).max(80).default(0),
  clinic: z.object({
    id: z.string().trim().min(1).refine(isSafeInternalId),
    name: z.string().trim().min(1).max(160),
    city: z.string().trim().min(1).max(80),
  }),
  consultationFee: z.number().finite().min(0).nullable().default(null),
  consultationModes: z
    .array(z.enum(["Online", "In-Person"]))
    .min(1)
    .default(["In-Person"]),
  averageRating: z.number().finite().min(0).max(5).nullable().default(null),
  totalReviews: z.number().finite().min(0).default(0),
  isVerified: z.boolean().default(false),
  nextAvailableSlot: z.string().trim().nullable().optional(),
  availableSlotCount: z.number().finite().min(0).optional(),
  hasAvailableSlots: z.boolean().optional(),
});

function normalizeUrgency(
  rawUrgency: unknown,
  safetyGuidance: string | null | undefined,
  isEmergencyFlag: unknown
): AIUrgencyLevel {
  if (isEmergencyFlag === true) {
    return "emergency";
  }

  if (typeof rawUrgency === "string") {
    const lower = rawUrgency.trim().toLowerCase();
    if (
      lower === "routine" ||
      lower === "prompt" ||
      lower === "urgent" ||
      lower === "emergency" ||
      lower === "unknown"
    ) {
      return lower;
    }
  }

  if (safetyGuidance && safetyGuidance.toLowerCase().includes("emergency")) {
    return "emergency";
  }

  return "unknown";
}

const rawResponseEnvelopeSchema = z.object({
  conversationId: z.string().trim().max(120).optional(),
  messageId: z.string().trim().max(120).optional(),
  reply: z.string().trim().min(1, "Assistant response text is missing."),
  urgency: z.unknown().optional(),
  isEmergency: z.unknown().optional(),
  safetyGuidance: z.string().trim().max(800).nullable().optional(),
  recommendedDepartment: z.unknown().optional(),
  recommendedDoctors: z.unknown().optional(),
  followUpQuestions: z.unknown().optional(),
  disclaimer: z.string().trim().max(500).nullable().optional(),
  createdAt: z.string().trim().optional(),
  isDemoPreview: z.boolean().optional(),
});

/**
 * Validates untrusted backend AI response payloads cleanly:
 * - Requires non-empty assistant `reply`
 * - Drops malformed department or doctor entries individually without crashing
 * - Normalizes unrecognized urgency safely while honoring emergency flags
 */
export function parseAIChatResponseData(
  raw: unknown
): { success: true; data: AIChatResponseData } | { success: false } {
  const baseParsed = rawResponseEnvelopeSchema.safeParse(raw);
  if (!baseParsed.success) {
    return { success: false };
  }

  const value = baseParsed.data;

  let validatedDepartment: RecommendedDepartment | null = null;
  if (value.recommendedDepartment) {
    const deptCheck = rawRecommendedDepartmentSchema.safeParse(
      value.recommendedDepartment
    );
    if (deptCheck.success) {
      validatedDepartment = deptCheck.data;
    }
  }

  const validatedDoctors: RecommendedDoctor[] = [];
  if (Array.isArray(value.recommendedDoctors)) {
    for (const item of value.recommendedDoctors) {
      const docCheck = rawRecommendedDoctorSchema.safeParse(item);
      if (docCheck.success) {
        validatedDoctors.push(docCheck.data);
      }
      if (validatedDoctors.length >= 4) {
        break;
      }
    }
  }

  const validatedFollowUps: string[] = [];
  if (Array.isArray(value.followUpQuestions)) {
    for (const q of value.followUpQuestions) {
      if (typeof q === "string" && q.trim().length > 0 && q.trim().length <= 180) {
        validatedFollowUps.push(q.trim());
      }
      if (validatedFollowUps.length >= 4) {
        break;
      }
    }
  }

  const urgency = normalizeUrgency(
    value.urgency,
    value.safetyGuidance,
    value.isEmergency
  );

  return {
    success: true,
    data: {
      conversationId: value.conversationId,
      messageId: value.messageId,
      reply: value.reply,
      urgency,
      safetyGuidance: value.safetyGuidance ?? null,
      recommendedDepartment:
        urgency === "emergency" ? null : validatedDepartment,
      recommendedDoctors: urgency === "emergency" ? [] : validatedDoctors,
      followUpQuestions:
        urgency === "emergency" ? [] : validatedFollowUps,
      disclaimer: value.disclaimer ?? null,
      createdAt: value.createdAt || new Date().toISOString(),
      isDemoPreview: value.isDemoPreview,
    },
  };
}
