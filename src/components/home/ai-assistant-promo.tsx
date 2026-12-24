"use client";

import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Info,
  MessageCircle,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

const AI_FEATURES = [
  {
    icon: MessageCircle,
    title: "General health guidance",
    description:
      "Describe common symptoms or care questions in plain language to get structured initial orientation.",
  },
  {
    icon: Compass,
    title: "Medical department suggestions",
    description:
      "Understand which specialty department—such as Cardiology, Dermatology, or General Medicine—may be relevant.",
  },
  {
    icon: Stethoscope,
    title: "Relevant specialist discovery",
    description:
      "Move smoothly from department guidance to exploring verified specialists available on CareSync.",
  },
] as const;

export function AiAssistantPromo() {
  return (
    <section
      aria-labelledby="ai-assistant-promo-heading"
      className="border-y border-border/60 bg-hero-bg/60 py-14 sm:py-16 lg:py-24 dark:bg-section-alt"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Content */}
          <ScrollReveal variant="fade-up" className="space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3.5 py-1 text-xs font-semibold tracking-wide text-primary shadow-2xs">
                <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
                <span>CareSync AI</span>
              </span>

              <h2
                id="ai-assistant-promo-heading"
                className="font-heading text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] font-semibold tracking-tight text-foreground text-balance"
              >
                Not sure which specialist to see?
              </h2>

              <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                Describe your concerns and receive general guidance about which
                medical department may be appropriate for your needs.
              </p>
            </div>

            <ul className="space-y-4">
              {AI_FEATURES.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-card text-primary shadow-2xs"
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-semibold text-foreground">
                      {title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-3 pt-1">
              <Button size="lg" asChild className="h-12 px-6 font-semibold">
                <Link href={PUBLIC_ROUTES.AI_ASSISTANT}>
                  <Sparkles className="size-4" aria-hidden="true" />
                  <span>Explore AI Health Assistant</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>

              <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <Info
                  className="mt-0.5 size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  AI guidance is informational and does not replace professional
                  medical advice.
                </span>
              </p>
            </div>
          </ScrollReveal>

          {/* Right Illustrative Conversation Preview */}
          <ScrollReveal
            variant="slide-left"
            delay={0.1}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-md">
              {/* Preview Header */}
              <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-2xs"
                  >
                    <Sparkles className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      CareSync AI
                    </p>
                    <p className="text-xs text-muted-foreground">
                      General health guidance
                    </p>
                  </div>
                </div>

                <Badge
                  variant="outline"
                  className="border-border bg-card text-[11px] text-muted-foreground"
                >
                  Example conversation
                </Badge>
              </div>

              {/* Static Safe Conversation Preview */}
              <div className="space-y-4 p-5 sm:p-6">
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground">
                    Can you help me find the right medical department?
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[90%] space-y-3 rounded-2xl rounded-tl-sm border border-border bg-muted/50 px-4 py-3.5 text-sm leading-relaxed text-foreground">
                    <p>
                      I can help you explore medical specialties and find
                      relevant healthcare professionals for your consultation.
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Link
                        href={PUBLIC_ROUTES.DOCTORS}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-primary/25 bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <Stethoscope className="size-3.5" aria-hidden="true" />
                        <span>Browse medical departments</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Footer (clearly illustrative, not a fake live input) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3.5 text-xs text-muted-foreground">
                <span>
                  Informational preview — interactive guidance opens in the
                  assistant view.
                </span>
                <Link
                  href={PUBLIC_ROUTES.AI_ASSISTANT}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <span>Open assistant</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
