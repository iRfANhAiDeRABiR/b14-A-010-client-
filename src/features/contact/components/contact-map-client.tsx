"use client";

import * as React from "react";
import L from "leaflet";
import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { buildContactDirectionsUrl } from "@/constants/contact";
import type { MapLocationMarker } from "@/features/contact/types/contact.types";

const DHAKA_DEFAULT_CENTER: [number, number] = [23.8103, 90.4125];

function createCareSyncMarkerIcon(isSelected: boolean): L.DivIcon {
  const fill = isSelected ? "#0F2942" : "#0F766E";
  const ring = isSelected ? "#2DD4BF" : "#FFFFFF";
  const size = isSelected ? 36 : 30;

  return L.divIcon({
    className: "caresync-map-pin",
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 36 44" aria-hidden="true" style="display:block;filter:drop-shadow(0 2px 4px rgba(15,23,42,0.28));">
      <path d="M18 2C9.716 2 3 8.716 3 17c0 10.6 13.4 23.4 14.1 24.06a1.3 1.3 0 0 0 1.8 0C19.6 40.4 33 27.6 33 17 33 8.716 26.284 2 18 2z" fill="${fill}" stroke="${ring}" stroke-width="2.5"/>
      <path d="M18 11v12M12 17h12" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`,
    iconSize: [size, Math.round((size * 44) / 36)],
    iconAnchor: [size / 2, Math.round((size * 44) / 36)],
    popupAnchor: [0, -Math.round((size * 38) / 36)],
  });
}

function MapViewportController({
  markers,
  selectedMarkerId,
}: {
  markers: readonly MapLocationMarker[];
  selectedMarkerId: string | null;
}) {
  const map = useMap();

  React.useEffect(() => {
    if (markers.length === 0) {
      return;
    }

    if (selectedMarkerId) {
      const target = markers.find((m) => m.id === selectedMarkerId);
      if (target) {
        map.setView([target.latitude, target.longitude], 14, {
          animate: true,
        });
        return;
      }
    }

    if (markers.length === 1) {
      map.setView([markers[0].latitude, markers[0].longitude], 14, {
        animate: false,
      });
      return;
    }

    const bounds = L.latLngBounds(
      markers.map((m) => [m.latitude, m.longitude] as [number, number])
    );
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
  }, [map, markers, selectedMarkerId]);

  return null;
}

export interface ContactMapClientProps {
  markers: readonly MapLocationMarker[];
  selectedMarkerId: string | null;
  onSelectMarker: (id: string) => void;
}

export function ContactMapClient({
  markers,
  selectedMarkerId,
  onSelectMarker,
}: ContactMapClientProps) {
  const defaultIcon = React.useMemo(() => createCareSyncMarkerIcon(false), []);
  const selectedIcon = React.useMemo(() => createCareSyncMarkerIcon(true), []);

  const initialCenter: [number, number] =
    markers.length > 0
      ? [markers[0].latitude, markers[0].longitude]
      : DHAKA_DEFAULT_CENTER;

  return (
    <div
      role="region"
      aria-label="Interactive healthcare locations map"
      className="relative isolate z-0 h-[300px] w-full overflow-hidden rounded-2xl border border-border bg-muted sm:h-[380px] lg:h-[430px]"
    >
      <MapContainer
        center={initialCenter}
        zoom={markers.length === 1 ? 14 : 7}
        scrollWheelZoom={false}
        className="size-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewportController
          markers={markers}
          selectedMarkerId={selectedMarkerId}
        />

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
            <Marker
              key={marker.id}
              position={[marker.latitude, marker.longitude]}
              icon={isSelected ? selectedIcon : defaultIcon}
              eventHandlers={{
                click: () => onSelectMarker(marker.id),
              }}
            >
              <Popup minWidth={210} maxWidth={270}>
                <div className="space-y-2 py-0.5 font-sans">
                  <div className="space-y-0.5">
                    {marker.category ? (
                      <p className="m-0 text-[11px] font-semibold text-[#0F766E]">
                        {marker.category}
                      </p>
                    ) : null}
                    <p className="m-0 text-sm font-bold text-[#0F172A]">
                      {marker.name}
                    </p>
                    <p className="m-0 flex items-start gap-1 text-xs text-[#475569]">
                      <MapPin
                        className="mt-0.5 size-3.5 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>{marker.address || marker.city}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {marker.href ? (
                      <Link
                        href={marker.href}
                        className="inline-flex items-center rounded-md bg-[#0F766E] px-2.5 py-1 text-xs font-semibold text-white no-underline hover:bg-[#115E59]"
                      >
                        View Clinic
                      </Link>
                    ) : null}

                    {directionsUrl ? (
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-semibold text-[#0F172A] no-underline hover:bg-[#F8FAFC]"
                      >
                        <span>Get Directions</span>
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
