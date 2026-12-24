import { CheckCircle2 } from "lucide-react";

import { Container } from "@/components/shared/container";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { CORE_CLINICAL_STANDARDS } from "@/constants/clinical-standards";

export function ClinicalStandards() {
  return (
    <section
      aria-labelledby="clinical-standards-heading"
      className="border-t border-border/60 bg-section-alt/65 py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-10">
        <SectionHeading
          titleId="clinical-standards-heading"
          eyebrow="Platform Commitments"
          title="Core Clinical Standards"
          description="Practical operational and technical standards that govern doctor verification, booking accuracy, fee transparency, and responsible AI guidance across CareSync."
        />

        <ol className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {CORE_CLINICAL_STANDARDS.map((standard, index) => (
            <li key={standard.number} className="h-full">
              <ScrollReveal
                variant="fade-up"
                delay={Math.min(index * 0.04, 0.24)}
                className="h-full"
              >
                <div className="flex h-full items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-2xs">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-accent font-heading text-xs font-bold text-primary"
                  >
                    {standard.number}
                  </span>

                  <div className="space-y-1.5">
                    <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
                      <span>{standard.title}</span>
                      <CheckCircle2
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {standard.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
