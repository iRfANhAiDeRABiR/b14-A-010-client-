import Link from "next/link";
import { Sparkles, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { AIHealthDisclaimer } from "@/features/ai-assistant/components/ai-health-disclaimer";
import { ConversationStarters } from "@/features/ai-assistant/components/conversation-starters";

export interface AssistantWelcomeProps {
  patientFirstName?: string | null;
  onSelectStarter: (prompt: string) => void;
}

export function AssistantWelcome({
  patientFirstName,
  onSelectStarter,
}: AssistantWelcomeProps) {
  const safeName = patientFirstName?.trim();

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4 sm:py-6">
      <div className="space-y-3 text-center">
        <div className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-accent text-primary shadow-2xs">
          <Sparkles className="size-6" aria-hidden="true" />
        </div>

        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-[1.75rem]">
          {safeName ? `Hello, ${safeName}!` : "Hello!"}{" "}
          <span className="text-primary">How can I help you today?</span>
        </h2>

        <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground">
          Describe your health concerns in your own words. I can provide general
          information and help you explore relevant medical departments and
          specialists.
        </p>

        <div className="pt-1">
          <Button asChild variant="outline" size="sm">
            <Link href={PUBLIC_ROUTES.DOCTORS}>
              <Stethoscope className="mr-1.5 size-4" aria-hidden="true" />
              Discover Specialists Directly
            </Link>
          </Button>
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Suggested Conversation Starters (Click to review before sending)
        </p>
        <ConversationStarters onSelectStarter={onSelectStarter} />
      </div>

      <AIHealthDisclaimer showPrivacyReminder />
    </div>
  );
}
