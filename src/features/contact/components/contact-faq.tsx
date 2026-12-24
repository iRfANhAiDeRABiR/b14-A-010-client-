"use client";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SUPPORT_FAQS } from "@/features/contact/constants/support-faq";

export function ContactFaq() {
  return (
    <section
      aria-labelledby="contact-faq-heading"
      className="bg-background py-12 sm:py-16"
    >
      <Container className="space-y-8">
        <SectionHeading
          titleId="contact-faq-heading"
          eyebrow="Support Help Center"
          title="Frequently Asked Questions"
          description="Find quick answers to common questions about appointments, payments, verification, and using CareSync."
        />

        <div className="max-w-4xl rounded-2xl border border-border bg-card px-5 py-2 shadow-2xs sm:px-7">
          <Accordion type="single" collapsible className="w-full">
            {SUPPORT_FAQS.map((faq) => (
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
