"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface TicketReferenceProps {
  ticketId: string;
  className?: string;
}

export function TicketReference({ ticketId, className }: TicketReferenceProps) {
  const [copied, setCopied] = React.useState(false);
  const [copyStatusText, setCopyStatusText] = React.useState("");
  const resetTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      setCopyStatusText(
        "Clipboard unavailable. Please select and copy the ticket reference manually."
      );
      toast.info(
        "Clipboard access is unavailable. You can select and copy the ticket reference manually.",
        { id: "ticket-copy-fallback" }
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(ticketId);
      setCopied(true);
      setCopyStatusText("Ticket reference copied.");
      toast.success("Ticket reference copied.", { id: "ticket-copy-success" });

      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        resetTimerRef.current = null;
      }, 2200);
    } catch {
      setCopied(false);
      setCopyStatusText(
        "Unable to copy automatically. Please select the ticket reference and copy it manually."
      );
      toast.error(
        "Unable to copy automatically. Please select and copy the ticket reference manually.",
        { id: "ticket-copy-error" }
      );
    }
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/25 bg-accent/55 px-4 py-3">
        <code className="font-mono text-base font-bold tracking-wide text-foreground select-all sm:text-lg">
          {ticketId}
        </code>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void handleCopy();
          }}
          aria-label={
            copied
              ? `Ticket reference ${ticketId} copied`
              : `Copy ticket reference ${ticketId}`
          }
          className="h-8 shrink-0 gap-1.5 bg-card"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-success" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </Button>
      </div>

      <span className="sr-only" aria-live="polite">
        {copyStatusText}
      </span>
    </div>
  );
}
