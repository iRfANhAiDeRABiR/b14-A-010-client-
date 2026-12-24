"use client";

import * as React from "react";
import { ArrowUp, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AI_CHAT_LANGUAGE_OPTIONS,
  AI_CHAT_MAX_MESSAGE_LENGTH,
} from "@/constants/ai-assistant";
import type { ChatLanguage } from "@/features/ai-assistant/types/ai-chat.types";
import { cn } from "@/lib/utils";

export interface ChatComposerProps {
  value: string;
  language: ChatLanguage;
  isSending: boolean;
  disabled?: boolean;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  onLanguageChange: (language: ChatLanguage) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  onEscape?: () => void;
}

export function ChatComposer({
  value,
  language,
  isSending,
  disabled = false,
  textareaRef: externalRef,
  onChange,
  onLanguageChange,
  onSubmit,
  onCancel,
  onEscape,
}: ChatComposerProps) {
  const internalRef = React.useRef<HTMLTextAreaElement | null>(null);
  const textareaRef = externalRef ?? internalRef;
  const isComposingRef = React.useRef(false);

  const trimmedLength = value.trim().length;
  const rawLength = value.length;
  const isOverLimit = rawLength > AI_CHAT_MAX_MESSAGE_LENGTH;
  const canSend =
    !disabled && !isSending && trimmedLength > 0 && !isOverLimit;

  const adjustHeight = React.useCallback((el: HTMLTextAreaElement | null) => {
    if (!el) {
      return;
    }
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, []);

  React.useEffect(() => {
    adjustHeight(textareaRef.current);
  }, [value, adjustHeight, textareaRef]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      onEscape?.();
      return;
    }

    // Never submit while an IME (e.g. Bangla Avro/IME) composition is active
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !isComposingRef.current &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      if (canSend) {
        onSubmit();
      }
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) {
          onSubmit();
        }
      }}
      className="rounded-2xl border border-border bg-card p-3 shadow-sm focus-within:border-primary/45 focus-within:ring-2 focus-within:ring-ring/20"
    >
      <div className="space-y-2.5">
        <label htmlFor="ai-chat-composer-input" className="sr-only">
          Describe your health concern or ask about a medical department
        </label>

        <Textarea
          id="ai-chat-composer-input"
          ref={textareaRef}
          rows={2}
          value={value}
          disabled={disabled || isSending}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => {
            isComposingRef.current = true;
          }}
          onCompositionEnd={() => {
            isComposingRef.current = false;
          }}
          placeholder="Describe your health concern or ask about a medical department..."
          className="min-h-[54px] max-h-[180px] resize-none border-0 bg-transparent p-1 text-sm leading-relaxed shadow-none focus-visible:ring-0"
        />

        {isOverLimit ? (
          <p role="alert" className="px-1 text-xs font-medium text-destructive">
            Message exceeds the {AI_CHAT_MAX_MESSAGE_LENGTH}-character limit.
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Preferred assistant language"
              value={language}
              disabled={disabled || isSending}
              onChange={(e) => onLanguageChange(e.target.value as ChatLanguage)}
              className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            >
              {AI_CHAT_LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>

            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              Enter to send · Shift + Enter for new line
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "text-[11px] tabular-nums",
                isOverLimit
                  ? "font-semibold text-destructive"
                  : rawLength > AI_CHAT_MAX_MESSAGE_LENGTH * 0.8
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-muted-foreground"
              )}
            >
              {rawLength}/{AI_CHAT_MAX_MESSAGE_LENGTH}
            </span>

            {isSending && onCancel ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onCancel}
                aria-label="Stop generating"
              >
                <Square className="mr-1.5 size-3.5 fill-current" aria-hidden="true" />
                Stop
              </Button>
            ) : (
              <Button
                type="submit"
                size="sm"
                disabled={!canSend}
                aria-label="Send message"
                className="h-9 px-3.5"
              >
                <ArrowUp className="mr-1 size-4" aria-hidden="true" />
                Send
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
