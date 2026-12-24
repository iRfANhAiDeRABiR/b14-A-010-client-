import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, MapPin } from "lucide-react";

import { Container } from "@/components/shared/container";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ILLUSTRATIVE_PARTNER_CENTERS } from "@/constants/clinical-standards";
import { PUBLIC_ROUTES } from "@/constants/routes";
import type { PartnerClinicSummary } from "@/features/homepage/types/homepage.types";

export interface PartnerCentersProps {
  clinics?: readonly PartnerClinicSummary[];
}

export function PartnerCenters({
  clinics = ILLUSTRATIVE_PARTNER_CENTERS,
}: PartnerCentersProps) {
  const hasIllustrative = clinics.some((clinic) => clinic.isIllustrative);

  return (
    <section
      aria-labelledby="partner-centers-heading"
      className="bg-background py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-10">
        <div className="space-y-3">
          {hasIllustrative ? (
            <Badge
              variant="outline"
              className="border-border bg-muted/60 text-muted-foreground"
            >
              Illustrative Facility Categories — Live Clinic Directory Coming in
              Step 07
            </Badge>
          ) : null}

          <SectionHeading
            titleId="partner-centers-heading"
            eyebrow="Care Network"
            title="Partner Medical Centers"
            description="CareSync is built to connect specialist clinics, hospitals, diagnostic centers, and telehealth providers into one structured directory."
            action={
              <Button variant="outline" asChild>
                <Link href={PUBLIC_ROUTES.CLINICS}>
                  <span>Explore Clinics &amp; Departments</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {clinics.map((clinic, index) => (
            <ScrollReveal
              key={clinic.id}
              variant="fade-up"
              delay={Math.min(index * 0.07, 0.21)}
            >
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
                {clinic.image ? (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    <Image
                      src={clinic.image}
                      alt={`${clinic.name} clinical environment`}
                      fill
                      sizes="(min-width: 768px) 31vw, 92vw"
                      className="object-cover object-center"
                    />
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <Building2 className="size-3.5" aria-hidden="true" />
                        <span>{clinic.category}</span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3" aria-hidden="true" />
                        <span>{clinic.city}</span>
                      </span>
                    </div>

                    <h3 className="font-heading text-lg font-semibold text-foreground">
                      {clinic.name}
                    </h3>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {clinic.summary}
                    </p>
                  </div>

                  {clinic.departments.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 border-t border-border/70 pt-3">
                      {clinic.departments.map((department) => (
                        <span
                          key={`${clinic.id}-${department}`}
                          className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          {department}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
