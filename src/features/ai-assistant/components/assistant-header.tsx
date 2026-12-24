"use client";

import * as React from "react";
import { Info, Menu, RotateCcw, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AISafetyDialog } from "@/features/ai-assistant/components/ai-safety-dialog";

export interface AssistantHeaderProps {
  hasConversation: boolean;
  isDemoPreview?: boolean;
  onRequestNewChat: () => void;
  onOpenMobileTools?: () => void;
}

export function AssistantHeader({
  hasConversation,
  isDemoPreview = false,
  onRequestNewChat,
  onOpenMobileTools,
}: AssistantHeaderProps) {
  const [safetyOpen, setSafetyOpen] = React.useState(false);

  return (
    <>
      <header className="flex flex-col gap-3 border-b border-border/80 bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          {onOpenMobileTools ? (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={onOpenMobileTools}
              aria-label="Open assistant tools"
              className="mt-0.5 lg:hidden"
            >
              <Menu className="size-4" aria-hidden="true" />
            </Button>
          ) : null}

          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-accent text-primary shadow-2xs"
          >
            <Sparkles className="size-5" />
          </span>

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl">
                AI Health Assistant
              </h1>
              <Badge
                variant="outline"
                className="border-primary/25 bg-accent/60 text-[11px] font-semibold text-primary"
              >
                CareSync AI
              </Badge>
              {isDemoPreview ? (
                <Badge
                  variant="outline"
                  className="border-amber-300 bg-amber-50 text-[11px] font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                >
                  Preview Mode
                </Badge>
              ) : null}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your assistant for general health information and specialist
              discovery.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSafetyOpen(true)}
            aria-label="Open safety information"
          >
            <Info className="mr-1.5 size-4 text-primary" aria-hidden="true" />
            Safety Info
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRequestNewChat}
            disabled={!hasConversation}
            aria-label="Start new conversation"
          >
            <RotateCcw className="mr-1.5 size-3.5" aria-hidden="true" />
            New Chat
          </Button>
        </div>
      </header>

      <AISafetyDialog open={safetyOpen} onOpenChange={setSafetyOpen} />
    </>
  );
}
