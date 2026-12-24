"use client";

import { Check } from "lucide-react";

import { BOOKING_STEPS } from "@/constants/appointment";
import type { BookingStepIndex } from "@/features/appointments/types/appointment.types";
import { cn } from "@/lib/utils";

export interface BookingStepperProps {
  currentStep: BookingStepIndex;
  maxReachedStep: BookingStepIndex;
  isReservationCreated?: boolean;
  onSelectStep?: (stepIndex: BookingStepIndex) => void;
}

export function BookingStepper({
  currentStep,
  maxReachedStep,
  isReservationCreated = false,
  onSelectStep,
}: BookingStepperProps) {
  const activeMeta = BOOKING_STEPS[currentStep];
  const progressPercentage = ((currentStep + 1) / BOOKING_STEPS.length) * 100;

  return (
    <nav aria-label="Appointment booking progress" className="w-full">
      {/* Mobile Compact Progress Bar */}
      <div className="space-y-2 rounded-xl border border-border bg-card p-3.5 sm:hidden">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-primary">
            Step {currentStep + 1} of {BOOKING_STEPS.length}
          </span>
          <span className="font-semibold text-foreground">
            {activeMeta.title}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Booking workflow progress"
          aria-valuenow={currentStep + 1}
          aria-valuemin={1}
          aria-valuemax={BOOKING_STEPS.length}
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Tablet / Desktop 4-Step Stepper */}
      <ol className="hidden grid-cols-4 gap-3 sm:grid">
        {BOOKING_STEPS.map((step) => {
          const isCurrent = step.index === currentStep;
          const isCompleted = step.index < currentStep;
          // Once a reservation has been created on the server, lock editing of Steps 1-3
          const canNavigate =
            Boolean(onSelectStep) &&
            !isReservationCreated &&
            step.index <= maxReachedStep &&
            step.index !== currentStep &&
            step.index < 3;

          return (
            <li key={step.code} className="min-w-0">
              <button
                type="button"
                disabled={!canNavigate && !isCurrent}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => {
                  if (canNavigate && onSelectStep) {
                    onSelectStep(step.index);
                  }
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                  isCurrent
                    ? "border-primary/45 bg-accent/70 text-foreground"
                    : isCompleted
                      ? "border-border bg-card text-foreground hover:border-primary/35"
                      : "cursor-not-allowed border-border/75 bg-muted/25 text-muted-foreground opacity-75",
                  canNavigate && "cursor-pointer"
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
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
                    step.code
                  )}
                </span>

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold sm:text-sm">
                    {step.title}
                  </p>
                  <p className="hidden truncate text-[11px] text-muted-foreground lg:block">
                    {isCompleted
                      ? "Completed"
                      : isCurrent
                        ? "In progress"
                        : "Upcoming"}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
