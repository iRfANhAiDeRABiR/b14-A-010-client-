import Link from "next/link";
import { ArrowRight, Building2, Check, Video } from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { CONSULTATION_MODE_GUIDES } from "@/constants/workflow";

export function ConsultationModes() {
  return (
    <section
      aria-labelledby="consultation-modes-heading"
      className="border-y border-border/60 bg-section-alt/65 py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-10">
        <SectionHeading
          titleId="consultation-modes-heading"
          eyebrow="Flexible Care Formats"
          title="Online or In-Person Consultations"
          description="Choose the visit format that works best for your schedule and clinical needs—each clearly marked on every specialist slot."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {CONSULTATION_MODE_GUIDES.map((mode) => {
            const Icon = mode.id === "online" ? Video : Building2;
            return (
              <article
                key={mode.id}
                className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6 shadow-2xs sm:p-8"
              >
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary"
                    >
                      <Icon className="size-6" />
                    </span>
                    <div>
                      <h3 className="font-heading text-xl font-semibold text-foreground">
                        {mode.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {mode.subtitle}
                      </p>
                    </div>
                  </div>

                  <ol className="space-y-3 border-t border-border/70 pt-5">
                    {mode.steps.map((stepText) => (
                      <li
                        key={stepText}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85"
                      >
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{stepText}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-2">
                  <Button variant="outline" asChild>
                    <Link href={PUBLIC_ROUTES.DOCTORS}>
                      <span>Find Specialists Offering {mode.title}</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
