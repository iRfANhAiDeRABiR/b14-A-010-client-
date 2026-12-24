import Link from "next/link";
import { ArrowRight, Mail, Stethoscope } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export function AboutCta() {
  return (
    <section
      aria-labelledby="about-cta-heading"
      className="bg-background py-14 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="rounded-[24px] border border-primary/20 bg-hero-bg px-6 py-10 text-center shadow-xs sm:px-10 sm:py-12 lg:px-14 lg:py-14 dark:border-border dark:bg-card">
          <div className="mx-auto max-w-2xl space-y-6">
            <div className="space-y-3">
              <h2
                id="about-cta-heading"
                className="font-heading text-[clamp(1.75rem,3vw,2.375rem)] leading-tight font-bold tracking-tight text-navy dark:text-foreground"
              >
                Discover a simpler way to manage your healthcare.
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                Explore medical specialists, review available appointments, and
                find care that fits your needs.
              </p>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                asChild
                className="h-12 w-full px-7 font-semibold sm:w-auto"
              >
                <Link href={PUBLIC_ROUTES.DOCTORS}>
                  <Stethoscope className="size-4" aria-hidden="true" />
                  <span>Find Specialists</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>

              <Button
                variant="outline"
                size="lg"
                asChild
                className="h-12 w-full bg-card px-7 font-semibold sm:w-auto"
              >
                <Link href={PUBLIC_ROUTES.CONTACT}>
                  <Mail className="size-4" aria-hidden="true" />
                  <span>Contact Us</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
