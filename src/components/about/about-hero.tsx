import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { PUBLIC_ROUTES } from "@/constants/routes";

export function AboutHero() {
  return (
    <section
      aria-labelledby="about-caresync-heading"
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
              About Us
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="inline-flex items-center rounded-full border border-primary/20 bg-card px-3.5 py-1 text-xs font-semibold tracking-wide text-primary">
              About CareSync
            </p>

            <h1
              id="about-caresync-heading"
              className="font-heading text-[clamp(2rem,4vw,3.125rem)] leading-[1.1] font-bold tracking-tight text-navy dark:text-foreground"
            >
              Making specialist care easier to access.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              CareSync brings patients, verified medical specialists, and
              healthcare facilities together through a clear, organized
              appointment and telehealth experience.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-card shadow-md">
              <Image
                src="/images/about/about-team.jpg"
                alt="Healthcare clinicians and physicians standing together in a modern medical environment"
                fill
                priority
                sizes="(min-width: 1024px) 48vw, 92vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
