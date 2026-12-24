import { Building2, Mail, MapPin, MessageSquareText, PhoneCall } from "lucide-react";

import { Container } from "@/components/shared/container";
import {
  buildContactDirectionsUrl,
  buildSafeTelHref,
  CONTACT_CONFIG,
  type ContactConfig,
} from "@/constants/contact";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ContactOptionCard } from "@/features/contact/components/contact-option-card";

export interface ContactOptionsProps {
  config?: ContactConfig;
}

export function ContactOptions({
  config = CONTACT_CONFIG,
}: ContactOptionsProps) {
  const telHref = buildSafeTelHref(config.supportPhone);
  const mailHref = config.supportEmail
    ? `mailto:${config.supportEmail}`
    : null;
  const officeDirectionsHref =
    config.mapLocationType === "office"
      ? buildContactDirectionsUrl({
          latitude: config.officeLatitude,
          longitude: config.officeLongitude,
          address: config.officeAddress,
          city: config.officeCity,
        })
      : null;

  return (
    <section aria-label="Support channels" className="py-8 sm:py-10">
      <Container>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: Call Support (or Support Ticket fallback if phone unconfigured) */}
          {telHref && config.supportPhoneDisplay ? (
            <ContactOptionCard
              icon={PhoneCall}
              title="Call Support"
              description="Speak with our support team about your CareSync account, appointment, or payment."
              detailLabel={config.supportPhoneDisplay}
              actionLabel="Call Now"
              href={telHref}
            />
          ) : (
            <ContactOptionCard
              icon={MessageSquareText}
              title="Support Ticket"
              description="Send a message to our support team for appointment, payment, or account assistance."
              detailLabel="Tracked with a ticket reference"
              actionLabel="Submit a Ticket"
              href="#contact-form"
            />
          )}

          {/* Card 2: Email Support (or Support Ticket fallback if email unconfigured) */}
          {mailHref && config.supportEmail ? (
            <ContactOptionCard
              icon={Mail}
              title="Email Support"
              description="Send us your questions and include any relevant support ticket reference."
              detailLabel={config.supportEmail}
              actionLabel="Send Email"
              href={mailHref}
            />
          ) : (
            <ContactOptionCard
              icon={Mail}
              title="Online Support Desk"
              description="Use our structured contact form to reach the right CareSync support category directly."
              detailLabel="Appointment, Payment & Account Help"
              actionLabel="Open Contact Form"
              href="#contact-form"
            />
          )}

          {/* Card 3: Visit Us (only when office is confirmed) OR Find a Clinic */}
          {officeDirectionsHref && config.officeAddress ? (
            <ContactOptionCard
              icon={MapPin}
              title="Visit Us"
              description="View directions and location details for our public support office."
              detailLabel={
                config.officeCity
                  ? `${config.officeAddress}, ${config.officeCity}`
                  : config.officeAddress
              }
              actionLabel="Get Directions"
              href={officeDirectionsHref}
              isExternal
            />
          ) : (
            <ContactOptionCard
              icon={Building2}
              title="Find a Clinic"
              description="Explore participating medical centers, diagnostic clinics, and specialist locations."
              detailLabel="Partner facilities across Bangladesh"
              actionLabel="Explore Clinics"
              href={PUBLIC_ROUTES.CLINICS}
            />
          )}
        </div>
      </Container>
    </section>
  );
}
