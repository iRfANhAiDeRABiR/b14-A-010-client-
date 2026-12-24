import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  ExternalLink,
  Hospital,
  MapPin,
  Phone,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { buildSafeDirectionsUrl } from "@/features/clinics/utils/clinic.utils";
import type { DoctorClinicSummary } from "@/features/doctors/types/doctor.types";

export interface DoctorClinicInfoProps {
  clinic: DoctorClinicSummary;
  additionalClinics?: readonly DoctorClinicSummary[];
}

function ClinicAffiliationRow({ clinic }: { clinic: DoctorClinicSummary }) {
  const directionsUrl = buildSafeDirectionsUrl(clinic);
  const clinicHref = ROUTE_HELPERS.clinicDetails(clinic.id);
  const hasLocalImage = Boolean(clinic.image && clinic.image.startsWith("/"));

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:w-44">
        {hasLocalImage && clinic.image ? (
          <Image
            src={clinic.image}
            alt={`${clinic.name} facility`}
            fill
            sizes="(min-width: 640px) 176px, 92vw"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-accent/50 text-primary">
            <Building2 className="size-8" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="space-y-1">
          {clinic.category ? (
            <p className="text-xs font-semibold text-primary">
              {clinic.category}
            </p>
          ) : null}

          <h3 className="font-heading text-base font-semibold text-foreground">
            <Link
              href={clinicHref}
              className="transition-colors hover:text-primary hover:underline"
            >
              {clinic.name}
            </Link>
          </h3>

          <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
            <MapPin
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              {clinic.address ? `${clinic.address}` : clinic.city}
              {clinic.address &&
              clinic.city &&
              !clinic.address.toLowerCase().includes(clinic.city.toLowerCase())
                ? `, ${clinic.city}`
                : ""}
            </span>
          </p>

          {clinic.phone ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Phone className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>{clinic.phone}</span>
            </p>
          ) : null}
        </div>

        {clinic.consultationModes && clinic.consultationModes.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {clinic.consultationModes.map((mode) => (
              <span
                key={mode}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground/85"
              >
                {mode === "Online" ? (
                  <Video className="size-3 text-primary" aria-hidden="true" />
                ) : (
                  <Hospital className="size-3 text-primary" aria-hidden="true" />
                )}
                <span>{mode}</span>
              </span>
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Button variant="outline" size="sm" asChild>
            <Link href={clinicHref}>View Clinic</Link>
          </Button>

          {directionsUrl ? (
            <Button variant="ghost" size="sm" asChild>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Get Directions</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function DoctorClinicInfo({
  clinic,
  additionalClinics = [],
}: DoctorClinicInfoProps) {
  if (!clinic?.name) {
    return null;
  }

  const allClinics = [
    clinic,
    ...additionalClinics.filter((c) => c.id !== clinic.id && c.name),
  ];

  return (
    <section
      aria-labelledby="clinic-info-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xs"
    >
      <h2
        id="clinic-info-heading"
        className="font-heading text-xl font-semibold tracking-tight text-foreground"
      >
        {allClinics.length > 1
          ? "Clinic & Hospital Affiliations"
          : "Clinic Information"}
      </h2>

      <div className="divide-y divide-border/70">
        {allClinics.map((item) => (
          <div key={item.id} className="py-4 first:pt-0 last:pb-0">
            <ClinicAffiliationRow clinic={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
