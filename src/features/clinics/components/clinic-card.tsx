import Image from "next/image";
import Link from "next/link";
import { Building2, Hospital, MapPin, Users, Video } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { PublicClinic } from "@/features/clinics/types/clinic.types";
import { cn } from "@/lib/utils";

export interface ClinicCardProps {
  clinic: PublicClinic;
  priorityImage?: boolean;
  className?: string;
}

export function ClinicCard({
  clinic,
  priorityImage = false,
  className,
}: ClinicCardProps) {
  const clinicHref = ROUTE_HELPERS.clinicDetails(clinic.id);
  const clinicDoctorsHref = ROUTE_HELPERS.doctorsByClinic(clinic.id);
  const hasLocalImage = Boolean(clinic.image && clinic.image.startsWith("/"));
  const hasDoctorCount =
    typeof clinic.doctorCount === "number" &&
    Number.isFinite(clinic.doctorCount);

  return (
    <article
      className={cn(
        "group/clinic-card flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
        className
      )}
    >
      {/* Facility Cover Image */}
      <Link
        href={clinicHref}
        aria-label={`View ${clinic.name}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        {hasLocalImage && clinic.image ? (
          <Image
            src={clinic.image}
            alt={`${clinic.name} medical center in ${clinic.city}`}
            fill
            priority={priorityImage}
            sizes="(min-width: 1280px) 380px, (min-width: 768px) 46vw, 94vw"
            className="object-cover transition-transform duration-300 group-hover/clinic-card:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-accent/55 text-primary">
            <Building2 className="size-10" aria-hidden="true" />
          </div>
        )}

        <div className="absolute top-3 left-3">
          <Badge
            variant="secondary"
            className="border border-border/80 bg-card/95 text-[11px] font-semibold text-foreground shadow-2xs backdrop-blur-xs"
          >
            {clinic.category}
          </Badge>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <div className="space-y-1.5">
          <h3 className="font-heading text-lg leading-snug font-semibold text-card-foreground">
            <Link
              href={clinicHref}
              className="line-clamp-1 transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
            >
              {clinic.name}
            </Link>
          </h3>

          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin
              className="mt-0.5 size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="line-clamp-2">
              {clinic.address || clinic.city}
            </span>
          </p>
        </div>

        {/* Available Departments */}
        {clinic.departments.length > 0 ? (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Available Departments
            </p>
            <div className="flex flex-wrap gap-1.5">
              {clinic.departments.slice(0, 4).map((dept) => (
                <span
                  key={dept.id}
                  className="rounded-md border border-border/80 bg-muted/45 px-2 py-0.5 text-[11px] font-medium text-foreground/85"
                >
                  {dept.name}
                </span>
              ))}
              {clinic.departments.length > 4 ? (
                <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                  +{clinic.departments.length - 4} more
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Meta Row */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
          {hasDoctorCount ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <Users className="size-3.5 text-primary" aria-hidden="true" />
              <span>
                {clinic.doctorCount === 1
                  ? "1 Specialist"
                  : `${clinic.doctorCount} Specialists`}
              </span>
            </span>
          ) : (
            <span className="font-medium text-muted-foreground">
              {clinic.city}
            </span>
          )}

          {clinic.consultationModes.length > 0 ? (
            <div className="flex items-center gap-2">
              {clinic.consultationModes.map((mode) => (
                <span
                  key={mode}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/80"
                >
                  {mode === "Online" ? (
                    <Video className="size-3 text-primary" aria-hidden="true" />
                  ) : (
                    <Hospital
                      className="size-3 text-primary"
                      aria-hidden="true"
                    />
                  )}
                  <span>{mode}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="grid grid-cols-2 gap-2.5 border-t border-border/70 bg-muted/25 px-5 py-4">
        <Button variant="default" size="sm" asChild className="h-9 w-full">
          <Link href={clinicHref}>View Clinic</Link>
        </Button>

        <Button variant="outline" size="sm" asChild className="h-9 w-full">
          <Link href={clinicDoctorsHref}>Find Doctors</Link>
        </Button>
      </div>
    </article>
  );
}
