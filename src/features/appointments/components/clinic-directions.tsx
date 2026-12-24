"use client";

import Link from "next/link";
import { Building2, ExternalLink, Hospital, Info, MapPin } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { buildSafeDirectionsUrl } from "@/features/clinics/utils/clinic.utils";

export interface ClinicDirectionsProps {
  appointment: AppointmentRecord;
}

export function ClinicDirections({ appointment }: ClinicDirectionsProps) {
  const clinicId = appointment.clinicId ?? appointment.doctor.clinicId ?? null;
  const clinicName =
    appointment.clinicName ?? appointment.doctor.clinicName ?? "Assigned Clinic";
  const clinicAddress =
    (appointment.clinicAddress ?? appointment.doctor.clinicAddress) ||
    undefined;
  const clinicCity =
    (appointment.clinicCity ?? appointment.doctor.clinicCity) || undefined;
  const coordinates =
    appointment.clinicCoordinates ?? appointment.doctor.clinicCoordinates;

  const directionsUrl = buildSafeDirectionsUrl({
    name: clinicName,
    address: clinicAddress,
    city: clinicCity,
    coordinates,
  });

  return (
    <DashboardSection
      title="Clinic Location & Check-In"
      description="In-person consultation venue and pre-visit arrival guidance."
    >
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Hospital className="size-4 text-primary" aria-hidden="true" />
              <span>{clinicName}</span>
            </div>

            {clinicAddress || clinicCity ? (
              <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  {[clinicAddress, clinicCity].filter(Boolean).join(", ")}
                </span>
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Detailed clinic address will be confirmed on your check-in pass.
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {clinicId ? (
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link href={ROUTE_HELPERS.clinicDetails(clinicId)}>
                  <Building2 className="size-4" aria-hidden="true" />
                  <span>Clinic Profile</span>
                </Link>
              </Button>
            ) : null}

            {directionsUrl ? (
              <Button asChild size="sm" className="gap-1.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="size-4" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        {appointment.arrivalInstructions ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-accent/40 px-3.5 py-3 text-xs leading-relaxed text-foreground">
            <Info
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Arrival Instructions</p>
              <p className="text-muted-foreground">
                {appointment.arrivalInstructions}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardSection>
  );
}
