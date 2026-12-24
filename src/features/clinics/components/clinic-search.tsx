"use client";

import * as React from "react";
import { Building2, MapPin, RotateCcw, Search, Stethoscope, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CORE_DEPARTMENT_NAMES } from "@/constants/departments";
import {
  CLINIC_CATEGORIES,
  type ClinicCategory,
  type ClinicFilters,
} from "@/features/clinics/types/clinic.types";
import { useDepartments } from "@/features/departments/hooks/use-departments";
import { useDoctorLocations } from "@/features/doctors/hooks/use-doctor-locations";

const ALL_VALUE = "__all__";
const SEARCH_DEBOUNCE_MS = 380;

export interface ClinicSearchProps {
  filters: ClinicFilters;
  onUpdateFilters: (
    patch: Partial<ClinicFilters>,
    options?: { history?: "push" | "replace" }
  ) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}

export function ClinicSearch({
  filters,
  onUpdateFilters,
  onClearAll,
  hasActiveFilters,
}: ClinicSearchProps) {
  const debounceRef = React.useRef<number | null>(null);
  const urlSearch = filters.search ?? "";

  const [searchInput, setSearchInput] = React.useState(urlSearch);
  const [syncedSearch, setSyncedSearch] = React.useState(urlSearch);

  if (urlSearch !== syncedSearch) {
    setSyncedSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  React.useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const { locations } = useDoctorLocations();
  const { departments } = useDepartments();

  const departmentNames = React.useMemo(
    () =>
      departments.length > 0
        ? departments.map((d) => d.name)
        : [...CORE_DEPARTMENT_NAMES],
    [departments]
  );

  const cancelDebounce = () => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    cancelDebounce();
    debounceRef.current = window.setTimeout(() => {
      debounceRef.current = null;
      onUpdateFilters(
        { search: value.trim() || undefined, page: 1 },
        { history: "replace" }
      );
    }, SEARCH_DEBOUNCE_MS);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    cancelDebounce();
    onUpdateFilters(
      { search: searchInput.trim() || undefined, page: 1 },
      { history: "push" }
    );
  };

  return (
    <form
      role="search"
      aria-label="Search clinics and healthcare centers"
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card p-4 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_180px_190px_185px_auto] lg:items-end">
        {/* Clinic Name Search */}
        <div className="space-y-1.5">
          <label
            htmlFor="clinic-directory-search"
            className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            Clinic or Service
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary"
              aria-hidden="true"
            />
            <input
              id="clinic-directory-search"
              type="text"
              value={searchInput}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search clinic, hospital, or service"
              className="h-10 w-full rounded-[10px] border border-input bg-background/70 pr-9 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/25 dark:bg-surface-elevated/60"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  cancelDebounce();
                  setSearchInput("");
                  onUpdateFilters({ search: undefined, page: 1 }, { history: "push" });
                }}
                aria-label="Clear clinic search"
                className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* City */}
        <div className="space-y-1.5">
          <label
            htmlFor="clinic-location-select"
            className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            City
          </label>
          <Select
            value={filters.location ?? ALL_VALUE}
            onValueChange={(value) =>
              onUpdateFilters(
                { location: value === ALL_VALUE ? undefined : value, page: 1 },
                { history: "push" }
              )
            }
          >
            <SelectTrigger
              id="clinic-location-select"
              aria-label="Filter clinics by city"
              className="w-full"
            >
              <div className="flex min-w-0 items-center gap-2">
                <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                <SelectValue placeholder="All Cities" />
              </div>
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={ALL_VALUE}>All Cities</SelectItem>
              {locations.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Department */}
        <div className="space-y-1.5">
          <label
            htmlFor="clinic-department-select"
            className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            Department
          </label>
          <Select
            value={filters.department ?? ALL_VALUE}
            onValueChange={(value) =>
              onUpdateFilters(
                { department: value === ALL_VALUE ? undefined : value, page: 1 },
                { history: "push" }
              )
            }
          >
            <SelectTrigger
              id="clinic-department-select"
              aria-label="Filter clinics by department"
              className="w-full"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Stethoscope
                  className="size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <SelectValue placeholder="All Departments" />
              </div>
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={ALL_VALUE}>All Departments</SelectItem>
              {departmentNames.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Facility Category */}
        <div className="space-y-1.5">
          <label
            htmlFor="clinic-category-select"
            className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            Facility Type
          </label>
          <Select
            value={filters.category ?? ALL_VALUE}
            onValueChange={(value) =>
              onUpdateFilters(
                {
                  category:
                    value === ALL_VALUE ? undefined : (value as ClinicCategory),
                  page: 1,
                },
                { history: "push" }
              )
            }
          >
            <SelectTrigger
              id="clinic-category-select"
              aria-label="Filter clinics by facility type"
              className="w-full"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Building2
                  className="size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <SelectValue placeholder="All Types" />
              </div>
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={ALL_VALUE}>All Types</SelectItem>
              {CLINIC_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button type="submit" className="h-10 flex-1 lg:flex-none">
            Search
          </Button>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClearAll}
              aria-label="Clear clinic filters"
              className="size-10 shrink-0"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>
    </form>
  );
}
