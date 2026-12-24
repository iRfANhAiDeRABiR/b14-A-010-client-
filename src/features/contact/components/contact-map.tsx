"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ExternalLink,
  MapPin,
  RefreshCw,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  buildContactDirectionsUrl,
  CONTACT_CONFIG,
  isValidCoordinatePair,
  type ContactConfig,
} from "@/constants/contact";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { useClinics } from "@/features/clinics/hooks/use-clinics";
import type { MapLocationMarker } from "@/features/contact/types/contact.types";
import { cn } from "@/lib/utils";

const LazyContactMapClient = dynamic(
  () =>
    import("@/features/contact/components/contact-map-client").then(
      (mod) => mod.ContactMapClient
    ),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        aria-label="Loading interactive map"
        className="h-[300px] w-full rounded-2xl sm:h-[380px] lg:h-[430px]"
      />
    ),
  }
);

class MapErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export interface ContactMapProps {
  config?: ContactConfig;
  initialMarkers?: readonly MapLocationMarker[];
}

export function ContactMap({
  config = CONTACT_CONFIG,
  initialMarkers,
}: ContactMapProps) {
  const isOfficeMode =
    config.mapLocationType === "office" &&
    Boolean(config.officeAddress) &&
    isValidCoordinatePair(config.officeLatitude, config.officeLongitude);

  const shouldFetchClinics = !initialMarkers && !isOfficeMode;

  const {
    clinics,
    isPending: isLoadingClinics,
    isError: isClinicsError,
    refetch: refetchClinics,
  } = useClinics({
    page: 1,
    limit: 12,
  });

  const markers = React.useMemo<MapLocationMarker[]>(() => {
    if (initialMarkers) {
      return initialMarkers.filter((item) =>
        isValidCoordinatePair(item.latitude, item.longitude)
      );
    }

    if (
      isOfficeMode &&
      config.officeAddress &&
      isValidCoordinatePair(config.officeLatitude, config.officeLongitude)
    ) {
      return [
        {
          id: "caresync-office",
          name: "CareSync Support Office",
          category: "Support Center",
          address: config.officeAddress,
          city: config.officeCity ?? "",
          latitude: config.officeLatitude,
          longitude: config.officeLongitude as number,
          isClinic: false,
        },
      ];
    }

    const validClinics: MapLocationMarker[] = [];
    for (const clinic of clinics) {
      const coords = clinic.coordinates;
      if (coords && isValidCoordinatePair(coords.lat, coords.lng)) {
        validClinics.push({
          id: clinic.id,
          name: clinic.name,
          category: clinic.category,
          address: clinic.address,
          city: clinic.city,
          latitude: coords.lat,
          longitude: coords.lng,
          href: ROUTE_HELPERS.clinicDetails(clinic.id),
          isClinic: true,
        });
      }
    }
    return validClinics;
  }, [clinics, config, initialMarkers, isOfficeMode]);

  const [selectedMarkerId, setSelectedMarkerId] = React.useState<string | null>(
    null
  );

  const heading = isOfficeMode ? "Find Us" : "Explore Clinic Locations";
  const description = isOfficeMode
    ? "Explore our public support office location and open turn-by-turn directions."
    : "Browse participating medical centers and partner clinics on the interactive map, or open directions directly.";

  const fallbackPanel = (
    <div className="flex h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card p-6 text-center sm:h-[380px] lg:h-[430px]">
      <div className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
        <Building2 className="size-6" aria-hidden="true" />
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-base font-semibold text-foreground">
          Interactive map unavailable
        </h3>
        <p className="text-sm text-muted-foreground">
          Browse participating medical centers directly in our clinic directory
          or retry loading locations.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {shouldFetchClinics ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void refetchClinics();
            }}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>Retry</span>
          </Button>
        ) : null}
        <Button size="sm" asChild>
          <Link href={PUBLIC_ROUTES.CLINICS}>
            <span>Browse Clinics &amp; Departments</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );

  return (
    <section
      aria-labelledby="contact-map-heading"
      className="border-t border-border/70 bg-section-alt/60 py-12 sm:py-16"
    >
      <Container className="space-y-8">
        <SectionHeading
          titleId="contact-map-heading"
          eyebrow={isOfficeMode ? "Public Location" : "Healthcare Network"}
          title={heading}
          description={description}
          action={
            <Button variant="outline" asChild>
              <Link href={PUBLIC_ROUTES.CLINICS}>
                <span>Explore All Clinics</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />

        {shouldFetchClinics && isLoadingClinics ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,1fr)]">
            <Skeleton className="h-[300px] w-full rounded-2xl sm:h-[380px] lg:h-[430px]" />
            <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          </div>
        ) : shouldFetchClinics && isClinicsError ? (
          fallbackPanel
        ) : markers.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
              <MapPin className="size-6" aria-hidden="true" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="text-base font-semibold text-foreground">
                Clinic locations will appear once connected
              </h3>
              <p className="text-sm text-muted-foreground">
                Explore the Clinics &amp; Departments directory to view
                participating medical centers and specialists.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href={PUBLIC_ROUTES.CLINICS}>
                <span>Open Clinics Directory</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(290px,1fr)] lg:items-start">
            <MapErrorBoundary fallback={fallbackPanel}>
              <LazyContactMapClient
                markers={markers}
                selectedMarkerId={selectedMarkerId}
                onSelectMarker={setSelectedMarkerId}
              />
            </MapErrorBoundary>

            {/* Accessible Text Location Directory & Directions Fallback */}
            <div
              aria-label="Displayed map locations"
              className="max-h-[430px] space-y-2.5 overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-border/70 pb-2.5">
                <h3 className="text-sm font-semibold text-foreground">
                  {isOfficeMode ? "Office Address" : "Participating Locations"}
                </h3>
                <span className="text-xs font-medium text-muted-foreground">
                  {markers.length}{" "}
                  {markers.length === 1 ? "location" : "locations"}
                </span>
              </div>

              <ul className="space-y-2.5">
                {markers.map((marker) => {
                  const isSelected = marker.id === selectedMarkerId;
                  const directionsUrl = buildContactDirectionsUrl({
                    latitude: marker.latitude,
                    longitude: marker.longitude,
                    name: marker.name,
                    address: marker.address,
                    city: marker.city,
                  });

                  return (
                    <li
                      key={marker.id}
                      className={cn(
                        "space-y-2 rounded-xl border p-3.5 transition-colors",
                        isSelected
                          ? "border-primary bg-accent/55"
                          : "border-border/80 bg-background/50 hover:border-primary/40"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedMarkerId(marker.id)}
                        className="w-full cursor-pointer text-left outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <p className="text-sm font-semibold text-foreground">
                          {marker.name}
                        </p>
                        <p className="mt-0.5 flex items-start gap-1.5 text-xs text-muted-foreground">
                          <MapPin
                            className="mt-0.5 size-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span>{marker.address || marker.city}</span>
                        </p>
                      </button>

                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        {marker.href ? (
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-7 px-2.5 text-xs"
                          >
                            <Link href={marker.href}>View Clinic</Link>
                          </Button>
                        ) : null}

                        {directionsUrl ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="h-7 px-2.5 text-xs text-primary hover:bg-accent"
                          >
                            <a
                              href={directionsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Get directions to ${marker.name}`}
                            >
                              <span>Get Directions</span>
                              <ExternalLink
                                className="size-3"
                                aria-hidden="true"
                              />
                            </a>
                          </Button>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
