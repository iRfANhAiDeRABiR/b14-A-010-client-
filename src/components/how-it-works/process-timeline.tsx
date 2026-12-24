import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  SearchCheck,
  Video,
  type LucideIcon,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import {
  BOOKING_WORKFLOW_STEPS,
  type WorkflowStepIconKey,
} from "@/constants/workflow";

const TIMELINE_ICONS: Record<WorkflowStepIconKey, LucideIcon> = {
  search: SearchCheck,
  calendar: CalendarCheck2,
  "credit-card": CreditCard,
  video: Video,
};

export function ProcessTimeline() {
  return (
    <section
      aria-labelledby="detailed-booking-process-heading"
      className="bg-background py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-12">
        <SectionHeading
          titleId="detailed-booking-process-heading"
          eyebrow="Step-by-Step Workflow"
          title="Four Clear Steps From Search to Consultation"
          description="Every stage of the CareSync booking experience is designed to keep availability, fees, and consultation records transparent."
        />

        <ol className="relative space-y-8 before:absolute before:top-6 before:bottom-6 before:left-6 before:hidden before:w-px before:bg-border md:before:block">
          {BOOKING_WORKFLOW_STEPS.map((step, index) => {
            const Icon = TIMELINE_ICONS[step.icon];
            return (
              <li key={step.number} className="relative md:pl-18">
                {/* Timeline Step Marker */}
                <div
                  aria-hidden="true"
                  className="mb-4 inline-flex size-12 items-center justify-center rounded-xl border border-primary/25 bg-accent text-primary shadow-2xs md:absolute md:top-0 md:left-0 md:mb-0"
                >
                  <Icon className="size-5" />
                </div>

                <ScrollReveal
                  variant="fade-up"
                  delay={Math.min(index * 0.06, 0.2)}
                >
                  <div className="grid grid-cols-1 gap-6 rounded-2xl border border-border bg-card p-6 shadow-2xs lg:grid-cols-12 lg:p-8">
                    <div className="space-y-3 lg:col-span-5">
                      <span className="inline-flex items-center rounded-md bg-muted px-2.5 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
                        Step {step.number}
                      </span>

                      <h3 className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                        {step.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {step.detailedSummary}
                      </p>

                      {step.ctaHref && step.ctaLabel ? (
                        <div className="pt-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={step.ctaHref}>
                              <span>{step.ctaLabel}</span>
                              <ArrowRight
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            </Link>
                          </Button>
                        </div>
                      ) : null}
                    </div>

                    <div className="border-t border-border/70 pt-5 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {step.highlights.map((highlight) => (
                          <li
                            key={highlight}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85"
                          >
                            <CheckCircle2
                              className="mt-0.5 size-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
