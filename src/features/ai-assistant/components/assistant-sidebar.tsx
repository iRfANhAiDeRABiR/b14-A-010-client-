"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  LifeBuoy,
  Phone,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AI_CONVERSATION_STARTERS,
  AI_HEALTH_DISCLAIMER_COPY,
} from "@/constants/ai-assistant";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { AISafetyDialog } from "@/features/ai-assistant/components/ai-safety-dialog";

export interface AssistantSidebarProps {
  hasConversation: boolean;
  onRequestNewChat: () => void;
  onSelectStarter: (prompt: string) => void;
  onNavigate?: () => void;
}

export function AssistantSidebar({
  hasConversation,
  onRequestNewChat,
  onSelectStarter,
  onNavigate,
}: AssistantSidebarProps) {
  const [safetyOpen, setSafetyOpen] = React.useState(false);

  return (
    <div className="flex h-full flex-col justify-between gap-5 p-4">
      <div className="space-y-5">
        <Button
          type="button"
          className="w-full justify-start"
          onClick={() => {
            onRequestNewChat();
            onNavigate?.();
          }}
        >
          <RotateCcw className="mr-2 size-4" aria-hidden="true" />
          New Chat
        </Button>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            Quick Questions
          </p>
          <div className="space-y-1.5">
            {AI_CONVERSATION_STARTERS.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectStarter(item.prompt);
                  onNavigate?.();
                }}
                className="w-full cursor-pointer rounded-lg border border-border/70 bg-background px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/35 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-ring"
              >
                {item.title}
              </button>
            ))}
          </div>
          {hasConversation ? (
            <p className="text-[11px] text-muted-foreground">
              Selecting a question fills the composer so you can edit before
              sending.
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 border-t border-border/70 pt-4">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            CareSync Navigation
          </p>
          <Link
            href={PUBLIC_ROUTES.DOCTORS}
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Stethoscope className="size-4 text-primary" aria-hidden="true" />
            <span>Find Specialists</span>
          </Link>
          <Link
            href={PUBLIC_ROUTES.CLINICS}
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Building2 className="size-4 text-primary" aria-hidden="true" />
            <span>Departments &amp; Clinics</span>
          </Link>
          <Link
            href={PUBLIC_ROUTES.CONTACT}
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <LifeBuoy className="size-4 text-primary" aria-hidden="true" />
            <span>Help &amp; Support</span>
          </Link>
        </div>
      </div>

      <div className="space-y-3 border-t border-border/70 pt-4">
        <button
          type="button"
          onClick={() => setSafetyOpen(true)}
          className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-primary/20 bg-accent/40 px-3 py-2 text-left text-xs font-semibold text-primary transition-colors hover:bg-accent"
        >
          <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
          <span>Medical Limitations &amp; Privacy</span>
        </button>

        <div className="rounded-xl border border-destructive-border/70 bg-destructive-subtle/30 p-3 text-[11px]">
          <p className="font-semibold text-destructive">Emergency Support</p>
          <div className="mt-1.5 space-y-1">
            {AI_HEALTH_DISCLAIMER_COPY.verifiedEmergencyServices.map((svc) => (
              <a
                key={svc.id}
                href={svc.telHref}
                className="flex items-center gap-1.5 font-medium text-foreground hover:underline"
              >
                <Phone className="size-3 text-destructive" aria-hidden="true" />
                <span>
                  {svc.name}: {svc.number}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <AISafetyDialog open={safetyOpen} onOpenChange={setSafetyOpen} />
    </div>
  );
}
