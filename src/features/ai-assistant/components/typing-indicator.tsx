import { Sparkles, Square } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface TypingIndicatorProps {
  onCancel?: () => void;
}

export function TypingIndicator({ onCancel }: TypingIndicatorProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-3"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-accent text-primary shadow-2xs"
      >
        <Sparkles className="size-4" />
      </span>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s] motion-reduce:animate-none" />
          <span className="size-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s] motion-reduce:animate-none" />
          <span className="size-2 rounded-full bg-primary animate-bounce motion-reduce:animate-none" />
        </div>

        <span className="text-xs font-medium text-muted-foreground">
          CareSync AI is preparing a response...
        </span>

        {onCancel ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <Square className="mr-1 size-3 fill-current" aria-hidden="true" />
            Stop Generating
          </Button>
        ) : null}
      </div>
    </div>
  );
}
