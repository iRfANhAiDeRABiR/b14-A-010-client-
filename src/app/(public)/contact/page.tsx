import { Suspense } from "react";
import type { Metadata } from "next";

import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ContactCta } from "@/features/contact/components/contact-cta";
import { ContactFaq } from "@/features/contact/components/contact-faq";
import { ContactForm } from "@/features/contact/components/contact-form";
import { ContactHero } from "@/features/contact/components/contact-hero";
import { ContactMap } from "@/features/contact/components/contact-map";
import { ContactOptions } from "@/features/contact/components/contact-options";
import { ContactSupportInfo } from "@/features/contact/components/contact-support-info";
import { EmergencyBanner } from "@/features/contact/components/emergency-banner";

export const metadata: Metadata = {
  title: {
    absolute: "Contact CareSync — Support & Assistance",
  },
  description:
    "Get help with CareSync appointments, payments, account access and specialist registration. Send a support request or explore available contact options.",
  alternates: {
    canonical: PUBLIC_ROUTES.CONTACT,
  },
  openGraph: {
    title: "Contact CareSync — Support & Assistance",
    description:
      "Get help with CareSync appointments, payments, account access and specialist registration. Send a support request or explore available contact options.",
    url: PUBLIC_ROUTES.CONTACT,
    type: "website",
  },
};

function ContactFormFallback() {
  return (
    <div
      aria-label="Loading support form"
      aria-busy="true"
      className="space-y-5 rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      <Skeleton className="h-7 w-52" />
      <Skeleton className="h-4 w-80 max-w-full" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
      <Skeleton className="h-12 w-full rounded-lg" />
      <Skeleton className="h-40 w-full rounded-lg" />
      <Skeleton className="h-12 w-full rounded-lg" />
    </div>
  );
}

export default function ContactPage() {
  return (
    <div>
      <ContactHero />

      <ContactOptions />

      <EmergencyBanner />

      {/* Main Support Area: Form (62%) + Support Sidebar (38%) */}
      <section aria-label="Support ticket submission" className="pb-12 sm:pb-16">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)] lg:items-start">
            <Suspense fallback={<ContactFormFallback />}>
              <ContactForm />
            </Suspense>

            <ContactSupportInfo />
          </div>
        </Container>
      </section>

      <ContactMap />

      <ContactFaq />

      <ContactCta />
    </div>
  );
}
