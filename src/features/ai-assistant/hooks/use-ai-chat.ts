"use client";

import * as React from "react";
import { toast } from "sonner";

import { AI_CHAT_MAX_HISTORY_MESSAGES } from "@/constants/ai-assistant";
import { getDemoAIChatResponse } from "@/features/ai-assistant/fixtures/demo-ai-chat";
import { aiChatRequestSchema } from "@/features/ai-assistant/schemas/ai-chat.schema";
import {
  aiService,
  normalizeAIChatError,
} from "@/features/ai-assistant/services/ai.service";
import type {
  AIChatHistoryEntry,
  AIChatResponseData,
  ChatLanguage,
  ChatMessage,
  ChatRequestError,
} from "@/features/ai-assistant/types/ai-chat.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

interface ChatState {
  messages: ChatMessage[];
  conversationId: string | undefined;
  isSending: boolean;
  language: ChatLanguage;
  draft: string;
}

type ChatAction =
  | { type: "SET_DRAFT"; value: string }
  | { type: "SET_LANGUAGE"; language: ChatLanguage }
  | { type: "START_SEND"; userMessage: ChatMessage; replaceMessageId?: string }
  | { type: "SEND_SUCCESS"; response: AIChatResponseData }
  | {
      type: "SEND_ERROR";
      failedMessage: ChatMessage;
    }
  | { type: "CANCEL_ACTIVE" }
  | { type: "RESET_CHAT" };

const INITIAL_CHAT_STATE: ChatState = {
  messages: [],
  conversationId: undefined,
  isSending: false,
  language: "en",
  draft: "",
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "SET_DRAFT":
      return { ...state, draft: action.value };

    case "SET_LANGUAGE":
      return { ...state, language: action.language };

    case "START_SEND": {
      if (action.replaceMessageId) {
        return {
          ...state,
          isSending: true,
          messages: state.messages.filter(
            (m) => m.id !== action.replaceMessageId
          ),
        };
      }
      return {
        ...state,
        isSending: true,
        draft: "",
        messages: [...state.messages, action.userMessage],
      };
    }

    case "SEND_SUCCESS": {
      const data = action.response;
      const assistantMessage: ChatMessage = {
        id:
          data.messageId ||
          `ai-msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: "assistant",
        content: data.reply,
        createdAt: data.createdAt || new Date().toISOString(),
        status: "completed",
        urgency: data.urgency,
        safetyGuidance: data.safetyGuidance ?? null,
        recommendedDepartment: data.recommendedDepartment ?? null,
        recommendedDoctors: data.recommendedDoctors ?? [],
        followUpQuestions: data.followUpQuestions ?? [],
        disclaimer: data.disclaimer ?? null,
        isDemoPreview: data.isDemoPreview,
      };

      return {
        ...state,
        isSending: false,
        conversationId: data.conversationId ?? state.conversationId,
        messages: [...state.messages, assistantMessage],
      };
    }

    case "SEND_ERROR":
      return {
        ...state,
        isSending: false,
        messages: [...state.messages, action.failedMessage],
      };

    case "CANCEL_ACTIVE":
      return {
        ...state,
        isSending: false,
      };

    case "RESET_CHAT":
      return {
        ...INITIAL_CHAT_STATE,
        language: state.language,
      };

    default:
      return state;
  }
}

function buildBoundedHistory(messages: readonly ChatMessage[]): AIChatHistoryEntry[] {
  return messages
    .filter(
      (msg) =>
        (msg.role === "user" || msg.role === "assistant") &&
        msg.status === "completed" &&
        msg.content.trim().length > 0
    )
    .slice(-AI_CHAT_MAX_HISTORY_MESSAGES)
    .map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: msg.content,
    }));
}

export function useAIChat() {
  const { user, isAuthenticated, role, refetchUser } = useAuth();
  const [state, dispatch] = React.useReducer(chatReducer, INITIAL_CHAT_STATE);

  const sessionEpochRef = React.useRef(0);
  const inFlightRef = React.useRef(false);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const isPatient = Boolean(isAuthenticated && user && role === "patient");
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  React.useEffect(() => {
    return () => {
      sessionEpochRef.current += 1;
      abortControllerRef.current?.abort();
      inFlightRef.current = false;
    };
  }, []);

  const executeChatRequest = React.useCallback(
    async (
      rawText: string,
      options: { retryMessageId?: string } = {}
    ): Promise<boolean> => {
      if (!isPatient || inFlightRef.current) {
        return false;
      }

      const validated = aiChatRequestSchema.safeParse({
        message: rawText,
        conversationId: state.conversationId,
        language: state.language,
      });

      if (!validated.success) {
        toast.error(
          validated.error.issues[0]?.message ??
            "Please enter a valid message.",
          { id: "ai-chat-validation" }
        );
        return false;
      }

      const cleanText = validated.data.message;
      const requestEpoch = sessionEpochRef.current;

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      inFlightRef.current = true;

      const priorCompletedHistory = buildBoundedHistory(
        options.retryMessageId
          ? state.messages.filter((m) => m.id !== options.retryMessageId)
          : state.messages
      );

      // Exclude duplicate trailing user message when retrying its failed assistant turn
      const boundedHistory =
        options.retryMessageId &&
        priorCompletedHistory.length > 0 &&
        priorCompletedHistory[priorCompletedHistory.length - 1]?.role === "user" &&
        priorCompletedHistory[priorCompletedHistory.length - 1]?.content ===
          cleanText
          ? priorCompletedHistory.slice(0, -1)
          : priorCompletedHistory;

      const userMessage: ChatMessage = {
        id: `usr-msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: "user",
        content: cleanText,
        createdAt: new Date().toISOString(),
        status: "completed",
      };

      dispatch({
        type: "START_SEND",
        userMessage,
        replaceMessageId: options.retryMessageId,
      });

      try {
        const requestPayload = {
          message: cleanText,
          ...(state.conversationId
            ? { conversationId: state.conversationId }
            : {}),
          ...(boundedHistory.length > 0 ? { history: boundedHistory } : {}),
          language: state.language,
        };

        const response = isDemoPreview
          ? await new Promise<AIChatResponseData>((resolve, reject) => {
              const timer = window.setTimeout(() => {
                if (controller.signal.aborted) {
                  reject(new DOMException("Aborted", "AbortError"));
                  return;
                }
                resolve(getDemoAIChatResponse(requestPayload));
              }, 350);

              controller.signal.addEventListener("abort", () => {
                window.clearTimeout(timer);
                reject(new DOMException("Aborted", "AbortError"));
              });
            })
          : await aiService.sendChatMessage(requestPayload, controller.signal);

        if (
          controller.signal.aborted ||
          requestEpoch !== sessionEpochRef.current
        ) {
          return false;
        }

        dispatch({ type: "SEND_SUCCESS", response });
        return true;
      } catch (err) {
        if (
          controller.signal.aborted ||
          requestEpoch !== sessionEpochRef.current ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return false;
        }

        const chatError: ChatRequestError = normalizeAIChatError(err);
        if (chatError.code === "ERR_CANCELED") {
          return false;
        }

        if (chatError.status === 401) {
          void refetchUser();
        }

        const failedMessage: ChatMessage = {
          id: `err-msg-${Date.now()}`,
          role: "system",
          content: chatError.message,
          createdAt: new Date().toISOString(),
          status: "failed",
          error: chatError,
          retryForText: chatError.canRetry ? cleanText : null,
        };

        dispatch({ type: "SEND_ERROR", failedMessage });
        return false;
      } finally {
        if (requestEpoch === sessionEpochRef.current) {
          inFlightRef.current = false;
        }
      }
    },
    [
      isDemoPreview,
      isPatient,
      refetchUser,
      state.conversationId,
      state.language,
      state.messages,
    ]
  );

  const sendMessage = React.useCallback(
    async (text?: string) => {
      return executeChatRequest(text ?? state.draft);
    },
    [executeChatRequest, state.draft]
  );

  const retryMessage = React.useCallback(
    async (failedMessageId: string) => {
      const target = state.messages.find((m) => m.id === failedMessageId);
      if (!target || !target.retryForText || inFlightRef.current) {
        return false;
      }
      return executeChatRequest(target.retryForText, {
        retryMessageId: failedMessageId,
      });
    },
    [executeChatRequest, state.messages]
  );

  const cancelActiveRequest = React.useCallback(() => {
    if (!inFlightRef.current) {
      return;
    }
    sessionEpochRef.current += 1;
    abortControllerRef.current?.abort();
    inFlightRef.current = false;
    dispatch({ type: "CANCEL_ACTIVE" });
  }, []);

  const startNewChat = React.useCallback(() => {
    sessionEpochRef.current += 1;
    abortControllerRef.current?.abort();
    inFlightRef.current = false;
    dispatch({ type: "RESET_CHAT" });
  }, []);

  const setDraft = React.useCallback((value: string) => {
    dispatch({ type: "SET_DRAFT", value });
  }, []);

  const setLanguage = React.useCallback((language: ChatLanguage) => {
    dispatch({ type: "SET_LANGUAGE", language });
  }, []);

  return {
    messages: state.messages,
    conversationId: state.conversationId,
    isSending: state.isSending,
    language: state.language,
    draft: state.draft,
    isDemoPreview,
    hasConversation: state.messages.length > 0,
    setDraft,
    setLanguage,
    sendMessage,
    retryMessage,
    cancelActiveRequest,
    startNewChat,
  };
}
