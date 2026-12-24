"use client";

import * as React from "react";
import { Building2, MapPin, Search, Stethoscope, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  BANGLADESH_SEARCH_CITIES,
  CORE_DEPARTMENT_NAMES,
} from "@/constants/departments";
import { ROUTE_HELPERS } from "@/constants/routes";
import { useDepartments } from "@/features/departments/hooks/use-departments";
import { useDoctorSearch } from "@/features/doctors/hooks/use-doctor-search";
import { cn } from "@/lib/utils";

interface SearchSuggestionItem {
  id: string;
  label: string;
  sublabel: string;
  type: "department" | "doctor";
  value: string;
}

export interface HeroSearchProps {
  specialtyInputRef?: React.RefObject<HTMLInputElement | null>;
  className?: string;
}

export function HeroSearch({ specialtyInputRef, className }: HeroSearchProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [locationQuery, setLocationQuery] = React.useState("");

  const [specialtyOpen, setSpecialtyOpen] = React.useState(false);
  const [specialtyActiveIndex, setSpecialtyActiveIndex] = React.useState(-1);

  const [cityOpen, setCityOpen] = React.useState(false);
  const [cityActiveIndex, setCityActiveIndex] = React.useState(-1);

  const lastNavigationRef = React.useRef<{ url: string; at: number } | null>(
    null
  );

  const { departments } = useDepartments();
  const { suggestions: doctorSuggestions } = useDoctorSearch({
    query: searchQuery,
    limit: 4,
    enabled: specialtyOpen,
  });

  const specialtySuggestions = React.useMemo<SearchSuggestionItem[]>(() => {
    const trimmed = searchQuery.trim().toLowerCase();

    const departmentNames =
      departments.length > 0
        ? departments.map((dept) => dept.name)
        : [...CORE_DEPARTMENT_NAMES];

    const matchingDepartments: SearchSuggestionItem[] = departmentNames
      .filter((name) => !trimmed || name.toLowerCase().includes(trimmed))
      .slice(0, 6)
      .map((name) => ({
        id: `dept-${name.toLowerCase().replace(/\s+/g, "-")}`,
        label: name,
        sublabel: "Medical Department",
        type: "department",
        value: name,
      }));

    const matchingDoctors: SearchSuggestionItem[] = doctorSuggestions.map(
      (doc) => ({
        id: `doc-${doc.id}`,
        label: doc.fullName,
        sublabel: `${doc.department.name} · ${doc.clinic.city}`,
        type: "doctor",
        value: doc.fullName,
      })
    );

    return [...matchingDepartments, ...matchingDoctors];
  }, [searchQuery, departments, doctorSuggestions]);

  const citySuggestions = React.useMemo(() => {
    const trimmed = locationQuery.trim().toLowerCase();
    return BANGLADESH_SEARCH_CITIES.filter(
      (city) => !trimmed || city.toLowerCase().includes(trimmed)
    );
  }, [locationQuery]);

  const navigateToSearch = (nextSearch: string, nextLocation: string) => {
    const targetUrl = ROUTE_HELPERS.doctorsSearch({
      search: nextSearch,
      location: nextLocation,
    });

    const now = Date.now();
    if (
      lastNavigationRef.current &&
      lastNavigationRef.current.url === targetUrl &&
      now - lastNavigationRef.current.at < 400
    ) {
      return;
    }

    lastNavigationRef.current = { url: targetUrl, at: now };
    setSpecialtyOpen(false);
    setCityOpen(false);
    router.push(targetUrl);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigateToSearch(searchQuery, locationQuery);
  };

  const handleSpecialtyKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (!specialtyOpen || specialtySuggestions.length === 0) {
      if (event.key === "ArrowDown" && specialtySuggestions.length > 0) {
        event.preventDefault();
        setSpecialtyOpen(true);
        setSpecialtyActiveIndex(0);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSpecialtyActiveIndex((prev) =>
        prev < specialtySuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSpecialtyActiveIndex((prev) =>
        prev > 0 ? prev - 1 : specialtySuggestions.length - 1
      );
    } else if (event.key === "Escape") {
      event.preventDefault();
      setSpecialtyOpen(false);
      setSpecialtyActiveIndex(-1);
    } else if (event.key === "Enter" && specialtyActiveIndex >= 0) {
      event.preventDefault();
      const chosen = specialtySuggestions[specialtyActiveIndex];
      if (chosen) {
        setSearchQuery(chosen.value);
        setSpecialtyOpen(false);
        setSpecialtyActiveIndex(-1);
      }
    }
  };

  const handleCityKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!cityOpen || citySuggestions.length === 0) {
      if (event.key === "ArrowDown" && citySuggestions.length > 0) {
        event.preventDefault();
        setCityOpen(true);
        setCityActiveIndex(0);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCityActiveIndex((prev) =>
        prev < citySuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setCityActiveIndex((prev) =>
        prev > 0 ? prev - 1 : citySuggestions.length - 1
      );
    } else if (event.key === "Escape") {
      event.preventDefault();
      setCityOpen(false);
      setCityActiveIndex(-1);
    } else if (event.key === "Enter" && cityActiveIndex >= 0) {
      event.preventDefault();
      const chosenCity = citySuggestions[cityActiveIndex];
      if (chosenCity) {
        setLocationQuery(chosenCity);
        setCityOpen(false);
        setCityActiveIndex(-1);
      }
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.45, delay: 0.25, ease: "easeOut" }
      }
      className={cn(
        "rounded-2xl border border-border bg-card p-3 shadow-md sm:p-4 dark:shadow-black/25",
        className
      )}
    >
      <form
        role="search"
        aria-label="Search medical specialists"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto] lg:items-end lg:gap-3"
      >
        {/* Field 1: Doctor / Specialty / Condition */}
        <div className="relative">
          <label
            htmlFor="hero-specialty-search"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            Doctor or Specialty
          </label>

          <div className="relative">
            <Stethoscope
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary"
              aria-hidden="true"
            />
            <input
              ref={specialtyInputRef}
              id="hero-specialty-search"
              name="search"
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={specialtyOpen && specialtySuggestions.length > 0}
              aria-controls="hero-specialty-listbox"
              aria-activedescendant={
                specialtyOpen && specialtyActiveIndex >= 0
                  ? specialtySuggestions[specialtyActiveIndex]?.id
                  : undefined
              }
              autoComplete="off"
              value={searchQuery}
              onFocus={() => setSpecialtyOpen(true)}
              onBlur={() => {
                setSpecialtyOpen(false);
                setSpecialtyActiveIndex(-1);
              }}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSpecialtyOpen(true);
                setSpecialtyActiveIndex(-1);
              }}
              onKeyDown={handleSpecialtyKeyDown}
              placeholder="Doctor, specialty or condition"
              className="h-12 w-full rounded-xl border border-input bg-background/70 pr-3.5 pl-10 text-base text-foreground transition-colors outline-none placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/25 md:text-sm dark:bg-surface-elevated/60 dark:focus:bg-surface-elevated"
            />
          </div>

          {specialtyOpen && specialtySuggestions.length > 0 ? (
            <ul
              id="hero-specialty-listbox"
              role="listbox"
              aria-label="Specialty and specialist suggestions"
              className="absolute right-0 left-0 z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
            >
              {specialtySuggestions.map((item, index) => {
                const isActive = index === specialtyActiveIndex;
                return (
                  <li
                    key={item.id}
                    id={item.id}
                    role="option"
                    aria-selected={isActive}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      setSearchQuery(item.value);
                      setSpecialtyOpen(false);
                      setSpecialtyActiveIndex(-1);
                    }}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-accent text-accent-foreground"
                        : "text-popover-foreground hover:bg-muted/70"
                    )}
                  >
                    {item.type === "doctor" ? (
                      <UserRound
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <Building2
                        className="size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{item.label}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.sublabel}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>

        {/* Field 2: City / Location */}
        <div className="relative">
          <label
            htmlFor="hero-location-search"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            City or Location
          </label>

          <div className="relative">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary"
              aria-hidden="true"
            />
            <input
              id="hero-location-search"
              name="location"
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={cityOpen && citySuggestions.length > 0}
              aria-controls="hero-city-listbox"
              aria-activedescendant={
                cityOpen && cityActiveIndex >= 0
                  ? `city-option-${citySuggestions[cityActiveIndex]}`
                  : undefined
              }
              autoComplete="off"
              value={locationQuery}
              onFocus={() => setCityOpen(true)}
              onBlur={() => {
                setCityOpen(false);
                setCityActiveIndex(-1);
              }}
              onChange={(event) => {
                setLocationQuery(event.target.value);
                setCityOpen(true);
                setCityActiveIndex(-1);
              }}
              onKeyDown={handleCityKeyDown}
              placeholder="Select city or location"
              className="h-12 w-full rounded-xl border border-input bg-background/70 pr-3.5 pl-10 text-base text-foreground transition-colors outline-none placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/25 md:text-sm dark:bg-surface-elevated/60 dark:focus:bg-surface-elevated"
            />
          </div>

          {cityOpen && citySuggestions.length > 0 ? (
            <ul
              id="hero-city-listbox"
              role="listbox"
              aria-label="City suggestions"
              className="absolute right-0 left-0 z-30 mt-1.5 max-h-56 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
            >
              {citySuggestions.map((city, index) => {
                const isActive = index === cityActiveIndex;
                return (
                  <li
                    key={city}
                    id={`city-option-${city}`}
                    role="option"
                    aria-selected={isActive}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      setLocationQuery(city);
                      setCityOpen(false);
                      setCityActiveIndex(-1);
                    }}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-accent text-accent-foreground"
                        : "text-popover-foreground hover:bg-muted/70"
                    )}
                  >
                    <MapPin
                      className="size-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="font-medium">{city}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>

        {/* Submit CTA */}
        <Button
          type="submit"
          size="lg"
          className="h-12 w-full px-6 text-sm font-semibold lg:w-auto"
        >
          <Search className="size-4" aria-hidden="true" />
          <span>Search Specialists</span>
        </Button>
      </form>
    </motion.div>
  );
}
