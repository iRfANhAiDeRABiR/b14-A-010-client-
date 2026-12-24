import { ExternalLink, PhoneCall, TriangleAlert } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { CONTACT_CONFIG, type ContactConfig } from "@/constants/contact";

export interface EmergencyBannerProps {
  config?: ContactConfig;
}

export function EmergencyBanner({
  config = CONTACT_CONFIG,
}: EmergencyBannerProps) {
  const { emergencyHelpline, healthHelpline } = config;

  return (
    <section
      id="emergency-helpline"
      aria-labelledby="emergency-banner-heading"
      className="scroll-mt-24 pb-8 sm:pb-10"
    >
      <Container>
        <div
          role="region"
          aria-label="Emergency medical guidance"
          className="rounded-2xl border border-destructive-border bg-destructive-subtle/75 p-5 shadow-2xs sm:p-6 dark:bg-destructive-subtle/40"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-destructive-border bg-card text-destructive shadow-2xs">
                <TriangleAlert className="size-5" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h2
                  id="emergency-banner-heading"
                  className="font-heading text-lg font-bold tracking-tight text-foreground"
                >
                  Need urgent medical help?
                </h2>

                <p className="max-w-2xl text-sm leading-relaxed text-foreground/85">
                  For a life-threatening or urgent medical emergency, contact
                  official emergency services immediately or visit the nearest
                  hospital emergency department. Do not wait for a response to a
                  CareSync support ticket.
                </p>

                <p className="text-xs text-muted-foreground">
                  Official Bangladesh helplines:{" "}
                  <a
                    href={emergencyHelpline.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-medium text-foreground underline underline-offset-2 hover:text-primary"
                  >
                    <span>
                      {emergencyHelpline.name} ({emergencyHelpline.number})
                    </span>
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>{" "}
                  and{" "}
                  <a
                    href={healthHelpline.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-medium text-foreground underline underline-offset-2 hover:text-primary"
                  >
                    <span>
                      {healthHelpline.name} ({healthHelpline.number})
                    </span>
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                  .
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
              <Button variant="destructive" size="default" asChild>
                <a
                  href={emergencyHelpline.telHref}
                  aria-label={`Call ${emergencyHelpline.name} at ${emergencyHelpline.number}`}
                >
                  <PhoneCall className="size-4" aria-hidden="true" />
                  <span>Call {emergencyHelpline.number} (Emergency)</span>
                </a>
              </Button>

              <Button variant="outline" size="default" asChild className="bg-card">
                <a
                  href={healthHelpline.telHref}
                  aria-label={`Call ${healthHelpline.name} at ${healthHelpline.number}`}
                >
                  <PhoneCall className="size-4 text-primary" aria-hidden="true" />
                  <span>Call {healthHelpline.number} (DGHS Health)</span>
                </a>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
