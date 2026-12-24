import { describe, expect, it } from "vitest";

import { AI_CHAT_MAX_MESSAGE_LENGTH } from "@/constants/ai-assistant";
import {
  aiChatRequestSchema,
  parseAIChatResponseData,
} from "@/features/ai-assistant/schemas/ai-chat.schema";
import { normalizeAIChatError } from "@/features/ai-assistant/services/ai.service";
import { ApiClientError } from "@/lib/api";

describe("AI Chat Validation, Safety Filtering & Error Normalization", () => {
  it("validates chat request length, rejects empty/whitespace messages, and accepts Bangla & English prompts", () => {
    expect(aiChatRequestSchema.safeParse({ message: "" }).success).toBe(false);
    expect(aiChatRequestSchema.safeParse({ message: "   \n\t  " }).success).toBe(
      false
    );
    expect(
      aiChatRequestSchema.safeParse({
        message: "a".repeat(AI_CHAT_MAX_MESSAGE_LENGTH + 1),
      }).success
    ).toBe(false);

    const validEn = aiChatRequestSchema.safeParse({
      message: "  Which department covers recurring migraines?  ",
      language: "en",
    });
    expect(validEn.success).toBe(true);
    if (validEn.success) {
      expect(validEn.data.message).toBe(
        "Which department covers recurring migraines?"
      );
    }

    const validBn = aiChatRequestSchema.safeParse({
      message: "আমার মাথাব্যথা কিসের জন্য হতে পারে?",
      language: "bn",
    });
    expect(validBn.success).toBe(true);
  });

  it("drops malformed recommendation entries safely while honoring emergency flags", () => {
    const parsed = parseAIChatResponseData({
      conversationId: "conv-1",
      messageId: "msg-1",
      reply: "General neurological evaluation can help assess persistent migraines.",
      urgency: "unrecognized-custom-tier",
      recommendedDepartment: {
        id: "dept-neurology",
        name: "Neurology",
        slug: "neurology",
        reason: "Specialist brain and nerve care.",
      },
      recommendedDoctors: [
        {
          id: "doc-valid-1",
          fullName: "Dr. Tariqul Islam",
          department: { id: "dept-neurology", name: "Neurology", slug: "neurology" },
          experience: 11,
          clinic: { id: "c-1", name: "Dhaka Neuro", city: "Dhaka" },
          consultationFee: 1400,
          consultationModes: ["Online"],
          averageRating: 4.8,
          totalReviews: 90,
          isVerified: true,
        },
        {
          id: "../../invalid-id",
          fullName: "Bad Actor",
        },
      ],
      followUpQuestions: ["What should I bring?", "", "Should I book online?"],
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.urgency).toBe("unknown");
      expect(parsed.data.recommendedDepartment?.slug).toBe("neurology");
      expect(parsed.data.recommendedDoctors).toHaveLength(1);
      expect(parsed.data.recommendedDoctors?.[0].id).toBe("doc-valid-1");
      expect(parsed.data.followUpQuestions).toEqual([
        "What should I bring?",
        "Should I book online?",
      ]);
    }

    // Emergency safety flag suppresses routine department & doctor bookings cleanly
    const emergencyParsed = parseAIChatResponseData({
      reply: "Seek emergency care immediately.",
      urgency: "weird-value",
      isEmergency: true,
      recommendedDepartment: {
        id: "dept-cardiology",
        name: "Cardiology",
        slug: "cardiology",
        reason: "Heart",
      },
      recommendedDoctors: [
        {
          id: "doc-valid-1",
          fullName: "Dr. Farhana Rahman",
          department: { id: "dept-cardiology", name: "Cardiology", slug: "cardiology" },
          experience: 10,
          clinic: { id: "c-1", name: "Heart Care", city: "Dhaka" },
          consultationFee: 1500,
          consultationModes: ["In-Person"],
          averageRating: 4.9,
          totalReviews: 50,
          isVerified: true,
        },
      ],
    });

    expect(emergencyParsed.success).toBe(true);
    if (emergencyParsed.success) {
      expect(emergencyParsed.data.urgency).toBe("emergency");
      expect(emergencyParsed.data.recommendedDepartment).toBeNull();
      expect(emergencyParsed.data.recommendedDoctors).toEqual([]);
    }
  });

  it("normalizes 401, 403, 408, 429, 503, network, and cancellation errors without leaking secrets", () => {
    expect(
      normalizeAIChatError(new ApiClientError({ status: 401, message: "JWT err" }))
        .canRetry
    ).toBe(false);
    expect(
      normalizeAIChatError(new ApiClientError({ status: 403, message: "Role err" }))
        .canRetry
    ).toBe(false);
    expect(
      normalizeAIChatError(new ApiClientError({ status: 408, message: "Timeout" }))
    ).toMatchObject({
      status: 408,
      canRetry: true,
      message: "The assistant is taking longer than expected. Please try again.",
    });
    expect(
      normalizeAIChatError(new ApiClientError({ status: 429, message: "Limit" }))
    ).toMatchObject({
      status: 429,
      canRetry: true,
      message:
        "You've reached the current message limit. Please wait before sending another message.",
    });
    expect(
      normalizeAIChatError(new ApiClientError({ status: 503, message: "GEMINI_API_KEY invalid" }))
        .message
    ).not.toContain("GEMINI_API_KEY");
    expect(
      normalizeAIChatError(
        new ApiClientError({ status: 0, message: "Aborted", isCanceled: true })
      )
    ).toMatchObject({
      code: "ERR_CANCELED",
      canRetry: false,
    });
  });
});
