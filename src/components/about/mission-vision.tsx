import Image from "next/image";
import {
  Accessibility,
  Compass,
  Eye,
  Heart,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  ABOUT_NARRATIVE,
  CORE_VALUES,
  type CoreValueIconKey,
} from "@/constants/clinical-standards";

const VALUE_ICONS: Record<CoreValueIconKey, LucideIcon> = {
  heart: Heart,
  eye: Eye,
  "shield-check": ShieldCheck,
  lock: Lock,
  accessibility: Accessibility,
  sparkles: Sparkles,
};

export function MissionVision() {
  return (
    <>
      {/* Our Story */}
      <section
        aria-labelledby="our-story-heading"
        className="bg-background py-14 sm:py-16 lg:py-24"
      >
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <ScrollReveal variant="fade-up" className="space-y-5 lg:col-span-7">
              <SectionHeading
                titleId="our-story-heading"
                eyebrow="Our Story"
                title="Built to Bring Clarity to Specialist Booking"
              />

              <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
                {ABOUT_NARRATIVE.storyParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal
              variant="slide-left"
              delay={0.08}
              className="lg:col-span-5"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                <Image
                  src="/images/about/about-consultation.jpg"
                  alt="Medical specialist reviewing care details on a tablet with a patient during an appointment"
                  fill
                  sizes="(min-width: 1024px) 40vw, 92vw"
                  className="object-cover object-center"
                />
              </div>
            </ScrollReveal>
          </div>
        </Container>
      </section>

      {/* Mission & Vision */}
      <section
        aria-label="CareSync mission and vision"
        className="border-y border-border/60 bg-section-alt/65 py-14 sm:py-16 lg:py-24"
      >
        <Container>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
            <ScrollReveal variant="fade-up">
              <article className="flex h-full flex-col gap-5 rounded-2xl border border-border bg-card p-7 shadow-2xs sm:p-9">
                <span
                  aria-hidden="true"
                  className="inline-flex size-12 items-center justify-center rounded-xl bg-accent text-primary"
                >
                  <Target className="size-6" />
                </span>
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                    Our Mission
                  </p>
                  <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                    Accessible, Transparent Specialist Care
                  </h2>
                  <p className="text-base leading-relaxed text-muted-foreground">
                    {ABOUT_NARRATIVE.mission}
                  </p>
                </div>
              </article>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={0.08}>
              <article className="flex h-full flex-col gap-5 rounded-2xl border border-border bg-card p-7 shadow-2xs sm:p-9">
                <span
                  aria-hidden="true"
                  className="inline-flex size-12 items-center justify-center rounded-xl bg-info-subtle text-info"
                >
                  <Compass className="size-6" />
                </span>
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold tracking-wider text-info uppercase">
                    Our Vision
                  </p>
                  <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                    Connected Patients and Healthcare Providers
                  </h2>
                  <p className="text-base leading-relaxed text-muted-foreground">
                    {ABOUT_NARRATIVE.vision}
                  </p>
                </div>
              </article>
            </ScrollReveal>
          </div>
        </Container>
      </section>

      {/* Core Values */}
      <section
        aria-labelledby="core-values-heading"
        className="bg-background py-14 sm:py-16 lg:py-24"
      >
        <Container className="space-y-10">
          <SectionHeading
            titleId="core-values-heading"
            eyebrow="What Guides Us"
            title="Core Platform Values"
            description="Every CareSync workflow is built around clear patient communication, accountable verification, and practical accessibility."
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_VALUES.map((value, index) => {
              const Icon = VALUE_ICONS[value.icon];
              return (
                <ScrollReveal
                  key={value.title}
                  variant="fade-up"
                  delay={Math.min(index * 0.05, 0.25)}
                >
                  <article className="flex h-full flex-col gap-3.5 rounded-2xl border border-border bg-card p-6 shadow-2xs">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-primary"
                    >
                      <Icon className="size-5" />
                    </span>
                    <h3 className="font-heading text-base font-semibold text-foreground">
                      {value.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {value.description}
                    </p>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </Container>
      </section>
    </>
  );
}
