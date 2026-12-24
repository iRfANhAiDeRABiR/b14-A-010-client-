import Link from "next/link";
import { AlertCircle, LogIn, RotateCcw, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { buildLoginRedirectUrl } from "@/features/auth/utils/auth.utils";
import type { ChatMessage } from "@/features/ai-assistant/types/ai-chat.types";

export interface ChatErrorMessageProps {
  message: ChatMessage;
  onRetry: (messageId: string) => void;
  isRetryingDisabled?: boolean;
}

export function ChatErrorMessage({
  message,
  onRetry,
  isRetryingDisabled = false,
}: ChatErrorMessageProps) {
  const err = message.error;
  const isUnauthorized = err?.status === 401;
  const canRetry = Boolean(message.retryForText && err?.canRetry);

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-destructive-border bg-destructive-subtle/40 p-4 text-sm"
    >
      <AlertCircle
        className="mt-0.5 size-4 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1 space-y-2.5">
        <p className="font-medium text-foreground">{message.content}</p>

        <div className="flex flex-wrap items-center gap-2">
          {canRetry ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isRetryingDisabled}
              onClick={() => onRetry(message.id)}
              className="bg-card"
            >
              <RotateCcw className="mr-1.5 size-3.5" aria-hidden="true" />
              Retry
            </Button>
          ) : null}

          {isUnauthorized ? (
            <Button asChild size="sm">
              <Link href={buildLoginRedirectUrl(PUBLIC_ROUTES.AI_ASSISTANT)}>
                <LogIn className="mr-1.5 size-3.5" aria-hidden="true" />
                Sign In Again
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="ghost">
              <Link href={PUBLIC_ROUTES.DOCTORS}>
                <Stethoscope className="mr-1.5 size-3.5" aria-hidden="true" />
                Browse Specialists
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
