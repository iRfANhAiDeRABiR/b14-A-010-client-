import { Info } from "lucide-react";

import { FooterLinks } from "@/components/layout/footer/footer-links";
import { SocialLinks } from "@/components/layout/footer/social-links";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Container } from "@/components/shared/container";
import {
  FOOTER_DEPARTMENT_LINKS,
  FOOTER_PATIENT_SERVICES,
  FOOTER_QUICK_LINKS,
  FOOTER_SUPPORT_LINKS,
} from "@/constants/navigation";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { SITE_CONFIG } from "@/constants/site";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-footer-border bg-footer-bg text-footer-foreground">
      <Container className="py-12 sm:py-14 lg:py-16">
        {/* Main Columns */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1 — Brand */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-4 lg:pr-6">
            <BrandLogo
              variant="light"
              size="md"
              href={PUBLIC_ROUTES.HOME}
            />

            <p className="max-w-sm text-sm leading-relaxed text-footer-muted">
              CareSync connects patients with verified healthcare specialists,
              making it easier to discover medical professionals, book
              appointments, and manage consultations in one place.
            </p>

            <SocialLinks />
          </div>

          {/* Column 2 — Quick Links */}
          <FooterLinks
            group={FOOTER_QUICK_LINKS}
            className="lg:col-span-2"
          />

          {/* Column 3 — Medical Departments */}
          <FooterLinks
            group={FOOTER_DEPARTMENT_LINKS}
            className="lg:col-span-2"
          />

          {/* Column 4 — Patient Services */}
          <FooterLinks
            group={FOOTER_PATIENT_SERVICES}
            className="lg:col-span-2"
          />

          {/* Column 5 — Support */}
          <FooterLinks
            group={FOOTER_SUPPORT_LINKS}
            className="lg:col-span-2"
          />
        </div>

        {/* Mandatory Healthcare Disclaimer */}
        <div
          role="note"
          aria-label="Healthcare disclaimer"
          className="mt-10 flex flex-col gap-3 rounded-xl border border-footer-border bg-footer-surface p-4 sm:mt-12 sm:flex-row sm:items-start sm:gap-3.5 sm:p-5"
        >
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-footer-accent/15 text-footer-accent">
            <Info className="size-4" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wide text-footer-foreground uppercase">
              Medical Disclaimer
            </p>
            <p className="text-sm leading-relaxed text-footer-muted">
              {SITE_CONFIG.medicalDisclaimer}
            </p>
          </div>
        </div>

        {/* Bottom Copyright Area */}
        <div className="mt-8 flex flex-col gap-2 border-t border-footer-border pt-6 text-xs text-footer-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <p>{SITE_CONFIG.tagline}</p>
        </div>
      </Container>
    </footer>
  );
}
