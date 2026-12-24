"use client";

import * as React from "react";
import { ShieldCheck } from "lucide-react";

import { AI_HEALTH_DISCLAIMER_COPY } from "@/constants/ai-assistant";
import { AISafetyDialog } from "@/features/ai-assistant/components/ai-safety-dialog";
import { cn } from "@/lib/utils";

export interface AIHealthDisclaimerProps {
  compact?: boolean;
  showPrivacyReminder?: boolean;
  className?: string;
}

export function AIHealthDisclaimer({
  compact = false,
  showPrivacyReminder = false,
  className,
}: AIHealthDisclaimerProps) {
  const [dialogOpen, setDialogOpen] = React.useState(false);

  return (
    <>
      <div
        role="note"
        aria-label="Medical disclaimer"
        className={cn(
          "rounded-xl border border-primary/20 bg-accent/40 px-4 py-3 text-xs leading-relaxed text-foreground/90 dark:bg-card",
          compact && "px-3 py-2",
          className
        )}
      >
        <div className="flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <p>
              <span>{AI_HEALTH_DISCLAIMER_COPY.concise} </span>
              <button
                type="button"
                onClick={() => setDialogOpen(true)}
                className="cursor-pointer font-semibold text-primary underline underline-offset-2 hover:text-primary-hover focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
              >
                Learn more
              </button>
            </p>
            {showPrivacyReminder ? (
              <p className="text-[11px] text-muted-foreground">
                {AI_HEALTH_DISCLAIMER_COPY.privacyReminder}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <AISafetyDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
