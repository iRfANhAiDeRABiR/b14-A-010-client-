"use client";

import * as React from "react";

import { AssistantMessage } from "@/features/ai-assistant/components/assistant-message";
import { AssistantWelcome } from "@/features/ai-assistant/components/assistant-welcome";
import { ChatErrorMessage } from "@/features/ai-assistant/components/chat-error-message";
import { PatientMessage } from "@/features/ai-assistant/components/patient-message";
import { ScrollToLatestButton } from "@/features/ai-assistant/components/scroll-to-latest-button";
import { TypingIndicator } from "@/features/ai-assistant/components/typing-indicator";
import type { ChatMessage } from "@/features/ai-assistant/types/ai-chat.types";

export interface ChatConversationProps {
  messages: readonly ChatMessage[];
  isSending: boolean;
  patientName?: string | null;
  patientImage?: string | null;
  onSelectSuggestion: (prompt: string) => void;
  onRetryMessage: (messageId: string) => void;
  onCancelActiveRequest: () => void;
}

function getFirstName(name?: string | null): string | null {
  const clean = name?.trim();
  if (!clean) {
    return null;
  }
  return clean.split(/\s+/)[0] || null;
}

export function ChatConversation({
  messages,
  isSending,
  patientName,
  patientImage,
  onSelectSuggestion,
  onRetryMessage,
  onCancelActiveRequest,
}: ChatConversationProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = React.useRef<HTMLDivElement | null>(null);
  const [isNearBottom, setIsNearBottom] = React.useState(true);

  const lastMessage = messages[messages.length - 1];
  const lastAssistantId = React.useMemo(() => {
    for (let idx = messages.length - 1; idx >= 0; idx -= 1) {
      if (messages[idx]?.role === "assistant") {
        return messages[idx].id;
      }
    }
    return null;
  }, [messages]);

  React.useEffect(() => {
    const sentinel = bottomSentinelRef.current;
    const container = scrollContainerRef.current;
    if (!sentinel || !container || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsNearBottom(entry.isIntersecting);
        }
      },
      { root: container, threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const scrollToLatest = React.useCallback((forceSmooth = false) => {
    const sentinel = bottomSentinelRef.current;
    if (!sentinel || typeof sentinel.scrollIntoView !== "function") {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    sentinel.scrollIntoView({
      behavior: !forceSmooth || prefersReducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, []);

  // Scroll when user submits a new message or when user is already near bottom
  React.useEffect(() => {
    if (messages.length === 0) {
      return;
    }
    if (lastMessage?.role === "user" || isNearBottom) {
      scrollToLatest(false);
    }
  }, [messages.length, isSending, lastMessage?.role, isNearBottom, scrollToLatest]);

  return (
    <div
      ref={scrollContainerRef}
      aria-label="Conversation history"
      className="relative flex-1 overflow-y-auto px-4 py-5 sm:px-6"
    >
      {messages.length === 0 && !isSending ? (
        <AssistantWelcome
          patientFirstName={getFirstName(patientName)}
          onSelectStarter={onSelectSuggestion}
        />
      ) : (
        <div
          aria-live="polite"
          aria-relevant="additions"
          className="mx-auto max-w-3xl space-y-5 pb-4"
        >
          {messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <PatientMessage
                  key={msg.id}
                  message={msg}
                  userName={patientName}
                  userImage={patientImage}
                />
              );
            }

            if (msg.role === "system") {
              return (
                <ChatErrorMessage
                  key={msg.id}
                  message={msg}
                  onRetry={onRetryMessage}
                  isRetryingDisabled={isSending}
                />
              );
            }

            return (
              <AssistantMessage
                key={msg.id}
                message={msg}
                isLatest={msg.id === lastAssistantId}
                onSelectFollowUp={onSelectSuggestion}
                disableFollowUps={isSending}
              />
            );
          })}

          {isSending ? (
            <TypingIndicator onCancel={onCancelActiveRequest} />
          ) : null}

          <ScrollToLatestButton
            visible={!isNearBottom && messages.length > 0}
            onClick={() => scrollToLatest(true)}
          />
        </div>
      )}

      <div ref={bottomSentinelRef} className="h-px w-full" aria-hidden="true" />
    </div>
  );
}
