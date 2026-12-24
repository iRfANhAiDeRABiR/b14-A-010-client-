import Link from "next/link";
import { ArrowLeft, Stethoscope } from "lucide-react";

import { BrandMark, Container, GoBackButton } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <Container
      as="main"
      className="flex min-h-screen flex-col items-center justify-center py-16"
    >
      <div className="flex w-full max-w-lg flex-col items-center rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-xs sm:px-10">
        <BrandMark size="md" className="mb-8" />

        <div className="mb-5 flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-accent text-primary">
          <Stethoscope className="size-7" aria-hidden="true" />
        </div>

        <Badge
          variant="outline"
          className="mb-4 border-primary/25 bg-accent text-accent-foreground"
        >
          404
        </Badge>

        <h1 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-bold tracking-tight text-foreground">
          Page not found
        </h1>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you&apos;re looking for may have moved or is no longer
          available.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href={PUBLIC_ROUTES.HOME}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </Button>

          <Button asChild variant="outline" size="lg">
            <Link href={PUBLIC_ROUTES.DOCTORS}>
              <Stethoscope className="size-4" aria-hidden="true" />
              <span>Find Specialists</span>
            </Link>
          </Button>

          <GoBackButton />
        </div>
      </div>
    </Container>
  );
}
