import { AI_CHAT_REQUEST_TIMEOUT_MS } from "@/constants/ai-assistant";
import { parseAIChatResponseData } from "@/features/ai-assistant/schemas/ai-chat.schema";
import type {
  AIChatRequest,
  AIChatResponse,
  AIChatResponseData,
  ChatRequestError,
} from "@/features/ai-assistant/types/ai-chat.types";
import { ApiClientError, api, isApiClientError } from "@/lib/api";

const AI_CHAT_ENDPOINT = "/ai/chat";

export function normalizeAIChatError(error: unknown): ChatRequestError {
  if (isApiClientError(error)) {
    if (error.isCanceled) {
      return {
        status: 0,
        code: "ERR_CANCELED",
        message: "Request cancelled.",
        canRetry: false,
      };
    }

    if (error.status === 401) {
      return {
        status: 401,
        code: "UNAUTHORIZED",
        message: "Your session has expired. Please sign in again to continue.",
        canRetry: false,
      };
    }

    if (error.status === 403) {
      return {
        status: 403,
        code: "FORBIDDEN",
        message:
          "Only patient accounts can use the AI Health Assistant consultation service.",
        canRetry: false,
      };
    }

    if (error.status === 408) {
      return {
        status: 408,
        code: "TIMEOUT",
        message: "The assistant is taking longer than expected. Please try again.",
        canRetry: true,
      };
    }

    if (error.status === 429) {
      return {
        status: 429,
        code: "RATE_LIMITED",
        message:
          "You've reached the current message limit. Please wait before sending another message.",
        canRetry: true,
      };
    }

    if (error.status === 400 || error.status === 422) {
      return {
        status: error.status,
        code: error.code || "VALIDATION_ERROR",
        message:
          error.message ||
          "Please review your message text and try submitting again.",
        canRetry: false,
      };
    }

    if (error.status === 502 || error.status === 503) {
      return {
        status: error.status,
        code: "AI_SERVICE_UNAVAILABLE",
        message:
          "The AI guidance service is currently unavailable. You can still browse verified specialists directly.",
        canRetry: true,
      };
    }

    if (error.status >= 500) {
      return {
        status: error.status,
        code: "SERVER_ERROR",
        message: "The assistant is temporarily unavailable.",
        canRetry: true,
      };
    }

    if (error.isNetworkError || error.status === 0) {
      return {
        status: 0,
        code: "NETWORK_ERROR",
        message: "Please check your internet connection and try again.",
        canRetry: true,
      };
    }
  }

  return {
    status: 500,
    code: "UNKNOWN_ERROR",
    message: "We couldn't generate a response. Please try again.",
    canRetry: true,
  };
}

export const aiService = {
  /**
   * Sends an authenticated patient chat request strictly to the CareSync Express backend.
   * Never calls Google Gemini directly from the browser and never logs health message content.
   */
  async sendChatMessage(
    payload: AIChatRequest,
    signal?: AbortSignal
  ): Promise<AIChatResponseData> {
    const cleanPayload: AIChatRequest = {
      message: payload.message.trim(),
      ...(payload.conversationId ? { conversationId: payload.conversationId } : {}),
      ...(payload.history && payload.history.length > 0
        ? { history: payload.history }
        : {}),
      ...(payload.language ? { language: payload.language } : {}),
    };

    const response = await api.post<AIChatResponse, AIChatRequest>(
      AI_CHAT_ENDPOINT,
      cleanPayload,
      {
        signal,
        timeout: AI_CHAT_REQUEST_TIMEOUT_MS,
      }
    );

    const parsed = parseAIChatResponseData(response?.data);
    if (!parsed.success) {
      throw new ApiClientError({
        status: 502,
        code: "INVALID_AI_RESPONSE",
        message:
          "We received an incomplete response from the assistant. Please try again.",
      });
    }

    return parsed.data;
  },
};
