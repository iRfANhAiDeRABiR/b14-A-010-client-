"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface TransactionReferenceProps {
  label: string;
  value: string;
  copiedToastMessage?: string;
  className?: string;
}

export function TransactionReference({
  label,
  value,
  copiedToastMessage,
  className,
}: TransactionReferenceProps) {
  const [copied, setCopied] = React.useState(false);
  const resetTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const toastText = copiedToastMessage ?? `${label} copied.`;

  const handleCopy = async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      toast.info(
        `Clipboard unavailable. Select and copy your ${label.toLowerCase()} manually.`,
        { id: `copy-fallback-${label}` }
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(toastText, { id: `copy-success-${label}` });

      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        resetTimerRef.current = null;
      }, 2200);
    } catch {
      toast.error(
        `Unable to copy automatically. Copy your ${label.toLowerCase()} manually.`,
        { id: `copy-error-${label}` }
      );
    }
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 px-3.5 py-2.5">
        <code className="min-w-0 break-all font-mono text-sm font-bold tracking-wide text-foreground select-all sm:text-base">
          {value}
        </code>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void handleCopy();
          }}
          aria-label={copied ? `${label} copied` : `Copy ${label} ${value}`}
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
    </div>
  );
}
