"use client";

import Link from "next/link";
import { ArrowRight, LifeBuoy } from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { HOW_IT_WORKS_FAQS } from "@/constants/workflow";

export function FrequentlyAskedQuestions() {
  return (
    <section
      aria-labelledby="how-it-works-faq-heading"
      className="border-t border-border/60 bg-section-alt/65 py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-10">
        <SectionHeading
          titleId="how-it-works-faq-heading"
          eyebrow="Common Questions"
          title="Frequently Asked Questions"
          description="Clear answers about specialist search, verification, consultations, receipts, and using the AI Health Assistant."
          action={
            <Button variant="outline" asChild>
              <Link href={ROUTE_HELPERS.contactWithSubject("appointment")}>
                <LifeBuoy className="size-4" aria-hidden="true" />
                <span>Contact Support</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />

        <div className="rounded-2xl border border-border bg-card px-5 py-2 shadow-2xs sm:px-7">
          <Accordion type="single" collapsible className="w-full">
            {HOW_IT_WORKS_FAQS.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger className="py-4 text-left text-base font-medium text-foreground hover:text-primary hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Container>
    </section>
  );
}
