"use client";

import * as React from "react";
import { MapPin } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDoctorLocations } from "@/features/doctors/hooks/use-doctor-locations";

const ALL_LOCATIONS_VALUE = "__all__";

export interface LocationFilterProps {
  value?: string;
  onChange: (location: string | undefined) => void;
  id?: string;
}

export function LocationFilter({
  value,
  onChange,
  id = "sidebar-location-filter",
}: LocationFilterProps) {
  const { locations } = useDoctorLocations();

  const optionList = React.useMemo(() => {
    const trimmed = value?.trim();
    if (
      trimmed &&
      !locations.some((city) => city.toLowerCase() === trimmed.toLowerCase())
    ) {
      return [trimmed, ...locations];
    }
    return locations;
  }, [locations, value]);

  const matchedValue = React.useMemo(() => {
    if (!value?.trim()) {
      return ALL_LOCATIONS_VALUE;
    }

    const lowered = value.trim().toLowerCase();
    const match = optionList.find((city) => city.toLowerCase() === lowered);
    return match ?? value.trim();
  }, [optionList, value]);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="sr-only">
        Filter by city or location
      </label>
      <Select
        value={matchedValue}
        onValueChange={(next) => {
          onChange(next === ALL_LOCATIONS_VALUE ? undefined : next);
        }}
      >
        <SelectTrigger id={id} className="w-full" aria-label="Filter by location">
          <div className="flex min-w-0 items-center gap-2">
            <MapPin
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <SelectValue placeholder="All Locations" />
          </div>
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL_LOCATIONS_VALUE}>All Locations</SelectItem>
          {optionList.map((city) => (
            <SelectItem key={city} value={city}>
              {city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
