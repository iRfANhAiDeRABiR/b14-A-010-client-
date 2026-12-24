import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export function ProcessHero() {
  return (
    <section
      aria-labelledby="how-it-works-page-heading"
      className="border-b border-border/60 bg-gradient-to-b from-hero-bg/75 to-background py-10 sm:py-14 lg:py-16"
    >
      <Container>
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <li>
              <Link
                href={PUBLIC_ROUTES.HOME}
                className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5 text-muted-foreground/70" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">
              How It Works
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="inline-flex items-center rounded-full border border-primary/20 bg-card px-3.5 py-1 text-xs font-semibold tracking-wide text-primary">
              CareSync Guide
            </p>

            <h1
              id="how-it-works-page-heading"
              className="font-heading text-[clamp(2rem,4vw,3rem)] leading-[1.12] font-bold tracking-tight text-navy dark:text-foreground"
            >
              Healthcare Made Simple
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Learn how to find a verified specialist, select an available
              appointment slot, complete checkout, and manage your consultations
              with CareSync.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" asChild className="h-11 px-6 font-semibold">
                <Link href={PUBLIC_ROUTES.DOCTORS}>
                  <span>Find a Specialist</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                asChild
                className="h-11 px-6 font-semibold"
              >
                <Link href={PUBLIC_ROUTES.AI_ASSISTANT}>
                  Explore AI Assistant
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-border bg-card shadow-md">
              <Image
                src="/images/healthcare/telehealth-consult.jpg"
                alt="Clinician wearing a headset conducting an online telehealth consultation on a laptop"
                fill
                priority
                sizes="(min-width: 1024px) 42vw, 92vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
