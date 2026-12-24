"use client";

import * as React from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmergencyGuidanceCard } from "@/features/ai-assistant/components/emergency-guidance-card";
import { FollowUpQuestions } from "@/features/ai-assistant/components/follow-up-questions";
import { RecommendedDepartmentCard } from "@/features/ai-assistant/components/recommended-department-card";
import { RecommendedDoctors } from "@/features/ai-assistant/components/recommended-doctors";
import { SafeMarkdownText } from "@/features/ai-assistant/components/safe-markdown-text";
import type { ChatMessage } from "@/features/ai-assistant/types/ai-chat.types";
import { formatTime } from "@/utils/format";

export interface AssistantMessageProps {
  message: ChatMessage;
  isLatest?: boolean;
  onSelectFollowUp: (question: string) => void;
  disableFollowUps?: boolean;
}

export function AssistantMessage({
  message,
  isLatest = false,
  onSelectFollowUp,
  disableFollowUps = false,
}: AssistantMessageProps) {
  const [copied, setCopied] = React.useState(false);
  const resetTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopyResponse = async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      toast.error(
        "Clipboard unavailable. You can select and copy the response text manually.",
        { id: "ai-copy-unavailable" }
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      toast.success("Response copied.", { id: "ai-copy-success" });

      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        resetTimerRef.current = null;
      }, 2200);
    } catch {
      toast.error("Unable to copy automatically. Copy manually from text.", {
        id: "ai-copy-failed",
      });
    }
  };

  const urgency = message.urgency ?? "unknown";
  const isEmergency = urgency === "emergency";
  const hasDepartment = Boolean(message.recommendedDepartment && !isEmergency);
  const doctors = isEmergency ? [] : (message.recommendedDoctors ?? []);
  const followUps = isEmergency ? [] : (message.followUpQuestions ?? []);

  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-accent text-primary shadow-2xs"
      >
        <Sparkles className="size-4" />
      </span>

      <div className="min-w-0 flex-1 space-y-3">
        <div className="rounded-2xl rounded-tl-sm border border-border/90 bg-accent/25 px-4 py-3.5 shadow-2xs dark:bg-card">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                CareSync AI
              </span>
              {message.isDemoPreview ? (
                <Badge
                  variant="outline"
                  className="border-amber-300 bg-amber-50 px-2 py-0 text-[10px] font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                >
                  Preview Response
                </Badge>
              ) : null}
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleCopyResponse()}
              aria-label={copied ? "Response copied" : "Copy response"}
              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              {copied ? (
                <>
                  <Check className="mr-1 size-3.5 text-success" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="mr-1 size-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>

          <SafeMarkdownText content={message.content} />

          {message.disclaimer ? (
            <p className="mt-3 border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
              {message.disclaimer}
            </p>
          ) : null}
        </div>

        {/* High-priority Emergency / Urgent Safety Guidance */}
        <EmergencyGuidanceCard
          urgency={urgency}
          safetyGuidance={message.safetyGuidance}
        />

        {/* Recommended Department (suppressed on emergencies) */}
        {hasDepartment && message.recommendedDepartment ? (
          <RecommendedDepartmentCard
            department={message.recommendedDepartment}
          />
        ) : null}

        {/* Recommended CareSync Specialists (suppressed on emergencies) */}
        {!isEmergency && (doctors.length > 0 || hasDepartment) ? (
          <RecommendedDoctors
            doctors={doctors}
            recommendedDepartment={message.recommendedDepartment}
          />
        ) : null}

        {/* Backend-suggested Follow-up Questions on latest assistant message */}
        {isLatest && followUps.length > 0 ? (
          <FollowUpQuestions
            questions={followUps}
            onSelectQuestion={onSelectFollowUp}
            disabled={disableFollowUps}
          />
        ) : null}

        <div className="px-1 text-[11px] text-muted-foreground">
          {formatTime(message.createdAt)}
        </div>
      </div>
    </div>
  );
}
