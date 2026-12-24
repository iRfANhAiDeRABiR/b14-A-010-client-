import {
  Baby,
  Bone,
  Brain,
  CalendarDays,
  HeartPulse,
  Stethoscope,
} from "lucide-react";

import {
  AI_CONVERSATION_STARTERS,
  type StarterIconKey,
} from "@/constants/ai-assistant";
import { cn } from "@/lib/utils";

const STARTER_ICONS: Record<StarterIconKey, typeof Brain> = {
  brain: Brain,
  "heart-pulse": HeartPulse,
  bone: Bone,
  baby: Baby,
  stethoscope: Stethoscope,
  "calendar-days": CalendarDays,
};

export interface ConversationStartersProps {
  onSelectStarter: (prompt: string) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function ConversationStarters({
  onSelectStarter,
  disabled = false,
  compact = false,
}: ConversationStartersProps) {
  return (
    <div
      className={cn(
        "grid gap-3",
        compact
          ? "grid-cols-1"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      )}
    >
      {AI_CONVERSATION_STARTERS.map((starter) => {
        const Icon = STARTER_ICONS[starter.icon] ?? Stethoscope;

        return (
          <button
            key={starter.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectStarter(starter.prompt)}
            className={cn(
              "group flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-3.5 text-left shadow-2xs transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
            )}
          >
            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="size-4" aria-hidden="true" />
            </span>

            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-semibold text-foreground">
                {starter.title}
              </p>
              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {starter.subtitle}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
