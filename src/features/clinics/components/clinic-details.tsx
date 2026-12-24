"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Hospital,
  MapPin,
  Phone,
  Stethoscope,
  Video,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { ClinicSpecialists } from "@/features/clinics/components/clinic-specialists";
import { useClinicDetails } from "@/features/clinics/hooks/use-clinic-details";
import { buildSafeDirectionsUrl } from "@/features/clinics/utils/clinic.utils";

export interface ClinicDetailsProps {
  clinicId: string;
}

function ClinicDetailsSkeleton() {
  return (
    <div
      aria-label="Loading medical center profile"
      aria-busy="true"
      className="pb-16 sm:pb-20"
    >
      <section className="border-b border-border/70 bg-hero-bg/75 py-8">
        <Container className="space-y-6">
          <Skeleton className="h-4 w-56" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
            <div className="space-y-4 py-2">
              <Skeleton className="h-6 w-32 rounded-full" />
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex gap-3 pt-2">
                <Skeleton className="h-10 w-36 rounded-lg" />
                <Skeleton className="h-10 w-36 rounded-lg" />
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

export function ClinicDetails({ clinicId }: ClinicDetailsProps) {
  const { clinic, isPending, isError, isNotFound, isDemoPreview, refetch } =
    useClinicDetails(clinicId);

  if (isPending) {
    return <ClinicDetailsSkeleton />;
  }

  if (isNotFound) {
    return (
      <Container className="py-16 sm:py-24">
        <EmptyState
          icon={Building2}
          title="Clinic unavailable"
          description="This medical center profile could not be found or is currently unavailable."
          action={
            <>
              <Button asChild>
                <Link href={PUBLIC_ROUTES.CLINICS}>
                  Browse Clinics &amp; Departments
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={PUBLIC_ROUTES.HOME}>
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  <span>Return Home</span>
                </Link>
              </Button>
            </>
          }
        />
      </Container>
    );
  }

  if (isError || !clinic) {
    return (
      <Container className="py-16 sm:py-24">
        <ErrorState
          title="Unable to load clinic details"
          message="We couldn't load this medical center's information right now. Please try again."
          onRetry={() => {
            void refetch();
          }}
          homeHref={PUBLIC_ROUTES.CLINICS}
          homeLabel="All Clinics"
        />
      </Container>
    );
  }

  const directionsUrl = buildSafeDirectionsUrl(clinic);
  const hasLocalImage = Boolean(clinic.image && clinic.image.startsWith("/"));

  return (
    <div className="pb-16 sm:pb-20">
      {/* 01. Clinic Introduction */}
      <section
        aria-labelledby="clinic-profile-heading"
        className="border-b border-border/70 bg-hero-bg/75 py-8 sm:py-10"
      >
        <Container className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                <li>
                  <Link
                    href={PUBLIC_ROUTES.HOME}
                    className="transition-colors hover:text-foreground"
                  >
                    Home
                  </Link>
                </li>
                <li aria-hidden="true" className="text-muted-foreground/70">
                  <ChevronRight className="size-3.5" />
                </li>
                <li>
                  <Link
                    href={PUBLIC_ROUTES.CLINICS}
                    className="transition-colors hover:text-foreground"
                  >
                    Clinics &amp; Departments
                  </Link>
                </li>
                <li aria-hidden="true" className="text-muted-foreground/70">
                  <ChevronRight className="size-3.5" />
                </li>
                <li>
                  <span
                    aria-current="page"
                    className="font-medium text-foreground"
                  >
                    {clinic.name}
                  </span>
                </li>
              </ol>
            </nav>

            {isDemoPreview ? (
              <Badge
                variant="outline"
                className="border-warning-border bg-warning-subtle text-warning"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-6 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.2fr)] lg:items-center">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
              {hasLocalImage && clinic.image ? (
                <Image
                  src={clinic.image}
                  alt={`${clinic.name} in ${clinic.city}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 520px, 94vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-accent/55 text-primary">
                  <Building2 className="size-12" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Badge
                  variant="secondary"
                  className="border border-primary/20 bg-accent text-xs font-semibold text-primary"
                >
                  {clinic.category}
                </Badge>

                <h1
                  id="clinic-profile-heading"
                  className="font-heading text-[clamp(1.625rem,3vw,2.25rem)] leading-tight font-bold tracking-tight text-foreground"
                >
                  {clinic.name}
                </h1>
              </div>

              <dl className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <dt className="sr-only">Address</dt>
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <dd>{clinic.address || clinic.city}</dd>
                </div>

                {clinic.openingHours ? (
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Hours</dt>
                    <Clock
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <dd>{clinic.openingHours}</dd>
                  </div>
                ) : null}

                {clinic.phone ? (
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Phone</dt>
                    <Phone
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <dd>{clinic.phone}</dd>
                  </div>
                ) : null}
              </dl>

              {clinic.consultationModes.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {clinic.consultationModes.map((mode) => (
                    <span
                      key={mode}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/45 px-3 py-1 text-xs font-medium text-foreground"
                    >
                      {mode === "Online" ? (
                        <Video
                          className="size-3.5 text-primary"
                          aria-hidden="true"
                        />
                      ) : (
                        <Hospital
                          className="size-3.5 text-primary"
                          aria-hidden="true"
                        />
                      )}
                      <span>{mode}</span>
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild>
                  <Link href={ROUTE_HELPERS.doctorsByClinic(clinic.id)}>
                    <Stethoscope className="size-4" aria-hidden="true" />
                    <span>Find Doctors Here</span>
                  </Link>
                </Button>

                {directionsUrl ? (
                  <Button variant="outline" asChild>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Get Directions</span>
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="mt-10 space-y-10">
        {/* 02–04. About, Services & Departments */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            {clinic.description ? (
              <section
                aria-labelledby="about-clinic-heading"
                className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-2xs"
              >
                <h2
                  id="about-clinic-heading"
                  className="font-heading text-xl font-semibold text-foreground"
                >
                  About This Medical Center
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {clinic.description}
                </p>
              </section>
            ) : null}

            {clinic.availableServices.length > 0 ? (
              <section
                aria-labelledby="clinic-services-heading"
                className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xs"
              >
                <h2
                  id="clinic-services-heading"
                  className="font-heading text-xl font-semibold text-foreground"
                >
                  Available Services
                </h2>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {clinic.availableServices.map((service) => (
                    <li
                      key={service}
                      className="flex items-start gap-2 text-sm text-foreground/90"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          {/* Departments & Location Sidebar */}
          <div className="space-y-6">
            {clinic.departments.length > 0 ? (
              <section
                aria-labelledby="clinic-departments-heading"
                className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xs"
              >
                <h2
                  id="clinic-departments-heading"
                  className="font-heading text-xl font-semibold text-foreground"
                >
                  Medical Departments
                </h2>
                <div className="flex flex-wrap gap-2">
                  {clinic.departments.map((dept) => (
                    <Link
                      key={dept.id}
                      href={ROUTE_HELPERS.doctorsByDepartment(dept.name)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/45 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                    >
                      <span>{dept.name}</span>
                      <ArrowUpRight
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            <section
              aria-labelledby="clinic-location-heading"
              className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-2xs"
            >
              <h2
                id="clinic-location-heading"
                className="font-heading text-xl font-semibold text-foreground"
              >
                Location &amp; Directions
              </h2>
              <p className="text-sm text-muted-foreground">
                {clinic.address || clinic.city}
              </p>
              {directionsUrl ? (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin className="size-4" aria-hidden="true" />
                    <span>Open in Maps</span>
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </Button>
              ) : null}
            </section>
          </div>
        </div>

        {/* 05. Affiliated Specialists */}
        <ClinicSpecialists clinicId={clinic.id} clinicName={clinic.name} />
      </Container>
    </div>
  );
}
