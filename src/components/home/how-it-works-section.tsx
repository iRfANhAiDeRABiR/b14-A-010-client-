import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { WorkflowStep } from "@/components/home/workflow-step";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { BOOKING_WORKFLOW_STEPS } from "@/constants/workflow";

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-caresync-works-heading"
      className="bg-background py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-12 lg:space-y-14">
        <SectionHeading
          titleId="how-caresync-works-heading"
          align="center"
          eyebrow="Simple Booking Process"
          title="How CareSync Works"
          description="From finding the right specialist to completing your consultation, CareSync brings every step of your healthcare journey together."
        />

        <ol
          aria-label="Four-step CareSync booking process"
          className="grid grid-cols-1 gap-2 lg:grid-cols-4 lg:gap-6"
        >
          {BOOKING_WORKFLOW_STEPS.map((step, index) => (
            <WorkflowStep
              key={step.number}
              step={step}
              index={index}
              isLast={index === BOOKING_WORKFLOW_STEPS.length - 1}
            />
          ))}
        </ol>

        <div className="flex justify-center pt-2">
          <Button variant="outline" size="lg" asChild>
            <Link href={PUBLIC_ROUTES.HOW_IT_WORKS}>
              <span>Learn More About How It Works</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
