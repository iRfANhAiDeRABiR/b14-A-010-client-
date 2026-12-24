"use client";

import * as React from "react";
import { Loader2, MapPin, Search, Stethoscope, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import {
  DoctorSearchSuggestions,
  flattenDoctorSuggestions,
  type FlattenedSuggestionItem,
} from "@/features/doctors/components/doctor-search-suggestions";
import { useDoctorLocations } from "@/features/doctors/hooks/use-doctor-locations";
import { useDoctorSuggestions } from "@/features/doctors/hooks/use-doctor-suggestions";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 380;

export interface DoctorSearchBarProps {
  search: string;
  location: string;
  onDebouncedSearchChange: (value: string | undefined) => void;
  onSubmitSearch: (params: {
    search?: string;
    location?: string;
  }) => void;
  onSelectDepartmentSuggestion: (department: string) => void;
  onSelectConditionSuggestion: (condition: string) => void;
  onLocationSelect: (location: string | undefined) => void;
  className?: string;
}

export function DoctorSearchBar({
  search,
  location,
  onDebouncedSearchChange,
  onSubmitSearch,
  onSelectDepartmentSuggestion,
  onSelectConditionSuggestion,
  onLocationSelect,
  className,
}: DoctorSearchBarProps) {
  const router = useRouter();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const searchDebounceRef = React.useRef<number | null>(null);
  const lastSubmitRef = React.useRef<{ key: string; at: number } | null>(null);

  const [searchInput, setSearchInput] = React.useState(search);
  const [syncedSearch, setSyncedSearch] = React.useState(search);

  const [locationInput, setLocationInput] = React.useState(location);
  const [syncedLocation, setSyncedLocation] = React.useState(location);

  // Sync local input fields when URL filters change externally (Back/Forward, chip removal, Reset All)
  if (search !== syncedSearch) {
    setSyncedSearch(search);
    setSearchInput(search);
  }

  if (location !== syncedLocation) {
    setSyncedLocation(location);
    setLocationInput(location);
  }

  const [suggestionsOpen, setSuggestionsOpen] = React.useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = React.useState(-1);

  const [cityOpen, setCityOpen] = React.useState(false);
  const [activeCityIndex, setActiveCityIndex] = React.useState(-1);

  const { locations } = useDoctorLocations();
  const { suggestions, isLoadingSuggestions } = useDoctorSuggestions({
    query: searchInput,
    limit: 6,
    enabled: suggestionsOpen,
  });

  const flattenedSuggestions = React.useMemo(
    () => flattenDoctorSuggestions(suggestions),
    [suggestions]
  );

  const citySuggestions = React.useMemo(() => {
    const trimmed = locationInput.trim().toLowerCase();
    return locations.filter(
      (city) => !trimmed || city.toLowerCase().includes(trimmed)
    );
  }, [locationInput, locations]);

  const cancelPendingSearchDebounce = React.useCallback(() => {
    if (searchDebounceRef.current !== null) {
      window.clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      if (searchDebounceRef.current !== null) {
        window.clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setSuggestionsOpen(false);
        setActiveSuggestionIndex(-1);
        setCityOpen(false);
        setActiveCityIndex(-1);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const handleSearchInputChange = (nextValue: string) => {
    setSearchInput(nextValue);
    setSuggestionsOpen(nextValue.trim().length >= 2);
    setActiveSuggestionIndex(-1);

    cancelPendingSearchDebounce();
    searchDebounceRef.current = window.setTimeout(() => {
      searchDebounceRef.current = null;
      const cleaned = nextValue.trim() || undefined;
      onDebouncedSearchChange(cleaned);
    }, SEARCH_DEBOUNCE_MS);
  };

  const handleClearSearch = () => {
    cancelPendingSearchDebounce();
    setSearchInput("");
    setSuggestionsOpen(false);
    setActiveSuggestionIndex(-1);
    onSubmitSearch({
      search: undefined,
      location: locationInput.trim() || undefined,
    });
  };

  const handleClearLocation = () => {
    setLocationInput("");
    setCityOpen(false);
    setActiveCityIndex(-1);
    onLocationSelect(undefined);
  };

  const handleSelectSuggestion = (item: FlattenedSuggestionItem) => {
    cancelPendingSearchDebounce();
    setSuggestionsOpen(false);
    setActiveSuggestionIndex(-1);

    if (item.group === "doctor") {
      router.push(ROUTE_HELPERS.doctorDetails(item.doctorId));
      return;
    }

    if (item.group === "department") {
      setSearchInput("");
      onSelectDepartmentSuggestion(item.value);
      return;
    }

    setSearchInput("");
    onSelectConditionSuggestion(item.value);
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    cancelPendingSearchDebounce();

    const nextSearch = searchInput.trim() || undefined;
    const nextLocation = locationInput.trim() || undefined;
    const dedupeKey = `${nextSearch ?? ""}::${nextLocation ?? ""}`;
    const now = Date.now();

    if (
      lastSubmitRef.current &&
      lastSubmitRef.current.key === dedupeKey &&
      now - lastSubmitRef.current.at < 300
    ) {
      return;
    }

    lastSubmitRef.current = { key: dedupeKey, at: now };
    setSuggestionsOpen(false);
    setCityOpen(false);
    onSubmitSearch({
      search: nextSearch,
      location: nextLocation,
    });
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    const hasItems = flattenedSuggestions.length > 0;

    if (!suggestionsOpen || !hasItems) {
      if (event.key === "ArrowDown" && hasItems) {
        event.preventDefault();
        setSuggestionsOpen(true);
        setActiveSuggestionIndex(0);
      } else if (event.key === "Escape") {
        setSuggestionsOpen(false);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev < flattenedSuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev > 0 ? prev - 1 : flattenedSuggestions.length - 1
      );
    } else if (event.key === "Escape") {
      event.preventDefault();
      setSuggestionsOpen(false);
      setActiveSuggestionIndex(-1);
    } else if (event.key === "Enter" && activeSuggestionIndex >= 0) {
      event.preventDefault();
      const chosen = flattenedSuggestions[activeSuggestionIndex];
      if (chosen) {
        handleSelectSuggestion(chosen);
      }
    }
  };

  const handleCityKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const hasCities = citySuggestions.length > 0;

    if (!cityOpen || !hasCities) {
      if (event.key === "ArrowDown" && hasCities) {
        event.preventDefault();
        setCityOpen(true);
        setActiveCityIndex(0);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveCityIndex((prev) =>
        prev < citySuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveCityIndex((prev) =>
        prev > 0 ? prev - 1 : citySuggestions.length - 1
      );
    } else if (event.key === "Escape") {
      event.preventDefault();
      setCityOpen(false);
      setActiveCityIndex(-1);
    } else if (event.key === "Enter" && activeCityIndex >= 0) {
      event.preventDefault();
      const chosenCity = citySuggestions[activeCityIndex];
      if (chosenCity) {
        setLocationInput(chosenCity);
        setCityOpen(false);
        setActiveCityIndex(-1);
        onLocationSelect(chosenCity);
      }
    }
  };

  const showSuggestionsDropdown =
    suggestionsOpen &&
    searchInput.trim().length >= 2 &&
    (isLoadingSuggestions || flattenedSuggestions.length > 0);

  return (
    <div
      ref={containerRef}
      className={cn(
        "rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-4",
        className
      )}
    >
      <form
        role="search"
        aria-label="Search doctors, specialties, conditions, and locations"
        onSubmit={handleFormSubmit}
        className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] lg:items-end"
      >
        {/* Search Input */}
        <div className="relative">
          <label
            htmlFor="catalog-doctor-search"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            Doctor, Specialty or Condition
          </label>
          <div className="relative">
            <Stethoscope
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary"
              aria-hidden="true"
            />
            <input
              id="catalog-doctor-search"
              name="search"
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showSuggestionsDropdown}
              aria-controls="catalog-search-suggestions-listbox"
              aria-activedescendant={
                showSuggestionsDropdown && activeSuggestionIndex >= 0
                  ? flattenedSuggestions[activeSuggestionIndex]?.id
                  : undefined
              }
              autoComplete="off"
              value={searchInput}
              onFocus={() => {
                if (searchInput.trim().length >= 2) {
                  setSuggestionsOpen(true);
                }
              }}
              onChange={(event) => handleSearchInputChange(event.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search doctor, specialty or condition"
              className="h-12 w-full rounded-xl border border-input bg-background/70 pr-10 pl-10 text-base text-foreground transition-colors outline-none placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/25 md:text-sm dark:bg-surface-elevated/60 dark:focus:bg-surface-elevated"
            />
            <div className="absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1">
              {isLoadingSuggestions && suggestionsOpen ? (
                <Loader2
                  className="size-4 animate-spin text-muted-foreground"
                  aria-hidden="true"
                />
              ) : null}
              {searchInput ? (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search query"
                  className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {showSuggestionsDropdown ? (
            <DoctorSearchSuggestions
              listboxId="catalog-search-suggestions-listbox"
              items={flattenedSuggestions}
              activeIndex={activeSuggestionIndex}
              isLoading={isLoadingSuggestions}
              onSelect={handleSelectSuggestion}
              onHighlight={setActiveSuggestionIndex}
            />
          ) : null}
        </div>

        {/* Location Input */}
        <div className="relative">
          <label
            htmlFor="catalog-location-search"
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
              id="catalog-location-search"
              name="location"
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={cityOpen && citySuggestions.length > 0}
              aria-controls="catalog-city-listbox"
              aria-activedescendant={
                cityOpen && activeCityIndex >= 0
                  ? `catalog-city-option-${citySuggestions[activeCityIndex]}`
                  : undefined
              }
              autoComplete="off"
              value={locationInput}
              onFocus={() => setCityOpen(true)}
              onChange={(event) => {
                setLocationInput(event.target.value);
                setCityOpen(true);
                setActiveCityIndex(-1);
              }}
              onKeyDown={handleCityKeyDown}
              placeholder="City or location"
              className="h-12 w-full rounded-xl border border-input bg-background/70 pr-10 pl-10 text-base text-foreground transition-colors outline-none placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/25 md:text-sm dark:bg-surface-elevated/60 dark:focus:bg-surface-elevated"
            />
            {locationInput ? (
              <button
                type="button"
                onClick={handleClearLocation}
                aria-label="Clear location"
                className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {cityOpen && citySuggestions.length > 0 ? (
            <ul
              id="catalog-city-listbox"
              role="listbox"
              aria-label="City and location suggestions"
              className="absolute right-0 left-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
            >
              {citySuggestions.map((city, index) => {
                const isActive = index === activeCityIndex;
                return (
                  <li
                    key={city}
                    id={`catalog-city-option-${city}`}
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveCityIndex(index)}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      setLocationInput(city);
                      setCityOpen(false);
                      setActiveCityIndex(-1);
                      onLocationSelect(city);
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

        {/* Submit Button */}
        <Button
          type="submit"
          size="lg"
          className="h-12 w-full px-6 text-sm font-semibold lg:w-auto"
        >
          <Search className="size-4" aria-hidden="true" />
          <span>Search Specialists</span>
        </Button>
      </form>
    </div>
  );
}
