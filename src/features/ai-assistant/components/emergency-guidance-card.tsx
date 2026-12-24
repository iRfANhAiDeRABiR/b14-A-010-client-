import { AlertTriangle, Phone, ShieldAlert } from "lucide-react";

import { AI_HEALTH_DISCLAIMER_COPY } from "@/constants/ai-assistant";
import type { AIUrgencyLevel } from "@/features/ai-assistant/types/ai-chat.types";
import { cn } from "@/lib/utils";

export interface EmergencyGuidanceCardProps {
  urgency: AIUrgencyLevel;
  safetyGuidance?: string | null;
  className?: string;
}

export function EmergencyGuidanceCard({
  urgency,
  safetyGuidance,
  className,
}: EmergencyGuidanceCardProps) {
  if (urgency !== "emergency" && urgency !== "urgent") {
    return null;
  }

  const isEmergency = urgency === "emergency";

  return (
    <div
      role="alert"
      aria-live={isEmergency ? "assertive" : "polite"}
      className={cn(
        "rounded-xl border p-4 shadow-2xs",
        isEmergency
          ? "border-destructive-border bg-destructive-subtle/80 text-foreground"
          : "border-warning-border bg-warning-subtle/80 text-foreground",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
            isEmergency
              ? "bg-destructive text-white"
              : "bg-amber-600 text-white"
          )}
        >
          {isEmergency ? (
            <ShieldAlert className="size-4" />
          ) : (
            <AlertTriangle className="size-4" />
          )}
        </span>

        <div className="min-w-0 flex-1 space-y-2">
          <h3 className="font-heading text-sm font-bold text-foreground">
            {isEmergency
              ? AI_HEALTH_DISCLAIMER_COPY.emergencyHeading
              : "Prompt Medical Evaluation Recommended"}
          </h3>

          <p className="text-xs leading-relaxed text-foreground/90">
            {safetyGuidance?.trim() ||
              (isEmergency
                ? AI_HEALTH_DISCLAIMER_COPY.emergencySummary
                : AI_HEALTH_DISCLAIMER_COPY.urgentSummary)}
          </p>

          {isEmergency ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {AI_HEALTH_DISCLAIMER_COPY.verifiedEmergencyServices.map(
                (svc) => (
                  <a
                    key={svc.id}
                    href={svc.telHref}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-destructive-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Phone
                      className="size-3.5 text-destructive"
                      aria-hidden="true"
                    />
                    <span>
                      {svc.name}: {svc.number}
                    </span>
                  </a>
                )
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
