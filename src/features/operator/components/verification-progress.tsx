"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export interface OnboardingStepDefinition {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
}

export const OPERATOR_ONBOARDING_STEPS: readonly OnboardingStepDefinition[] = [
  {
    id: 0,
    title: "Professional Info",
    shortTitle: "Info",
    description: "Title, department, license & bio",
  },
  {
    id: 1,
    title: "Qualifications",
    shortTitle: "Degrees",
    description: "Medical degrees & institutions",
  },
  {
    id: 2,
    title: "Clinic & Fees",
    shortTitle: "Practice",
    description: "Affiliation, city, fee & modes",
  },
  {
    id: 3,
    title: "Credentials",
    shortTitle: "Documents",
    description: "Protected license & certificates",
  },
  {
    id: 4,
    title: "Review & Submit",
    shortTitle: "Review",
    description: "Confirm details & submit",
  },
] as const;

export interface VerificationProgressProps {
  currentStep: number;
  maxReachedStep: number;
  onSelectStep: (stepIndex: number) => void;
}

export function VerificationProgress({
  currentStep,
  maxReachedStep,
  onSelectStep,
}: VerificationProgressProps) {
  return (
    <nav aria-label="Doctor onboarding progress" className="w-full">
      <ol className="grid grid-cols-5 gap-2 sm:gap-3">
        {OPERATOR_ONBOARDING_STEPS.map((step, index) => {
          const isCurrent = index === currentStep;
          const isCompleted = index < currentStep;
          const isClickable = index <= maxReachedStep && index !== currentStep;

          return (
            <li key={step.id} className="min-w-0">
              <button
                type="button"
                disabled={!isClickable && !isCurrent}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => {
                  if (isClickable) {
                    onSelectStep(index);
                  }
                }}
                className={cn(
                  "group flex w-full flex-col items-start gap-2 rounded-xl border p-2.5 text-left transition-colors outline-none sm:p-3",
                  "focus-visible:ring-3 focus-visible:ring-ring/30",
                  isCurrent
                    ? "border-primary/45 bg-accent/70 text-foreground"
                    : isCompleted
                      ? "border-border bg-card text-foreground hover:border-primary/35"
                      : isClickable
                        ? "border-border bg-card text-muted-foreground hover:border-primary/30"
                        : "cursor-not-allowed border-border/70 bg-muted/25 text-muted-foreground opacity-70"
                )}
              >
                <div className="flex w-full items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                      isCurrent
                        ? "bg-primary text-primary-foreground"
                        : isCompleted
                          ? "bg-primary/15 text-primary"
                          : "bg-muted text-muted-foreground"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : (
                      index + 1
                    )}
                  </span>

                  <span className="truncate text-xs font-semibold sm:hidden">
                    {step.shortTitle}
                  </span>
                  <span className="hidden truncate text-xs font-semibold sm:inline">
                    {step.title}
                  </span>
                </div>

                <span className="hidden line-clamp-1 text-[11px] leading-snug text-muted-foreground md:block">
                  {step.description}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
