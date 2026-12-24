"use client";

import { ArrowUpDown } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DOCTOR_SORT_OPTIONS } from "@/constants/doctor-filters";
import type { DoctorSortOption } from "@/features/doctors/types/doctor.types";

export interface DoctorSortProps {
  value: DoctorSortOption;
  onChange: (sort: DoctorSortOption) => void;
}

export function DoctorSort({ value, onChange }: DoctorSortProps) {
  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="doctor-sort-select"
        className="hidden text-xs font-medium text-muted-foreground sm:inline"
      >
        Sort by
      </label>
      <Select
        value={value}
        onValueChange={(next) => onChange(next as DoctorSortOption)}
      >
        <SelectTrigger
          id="doctor-sort-select"
          size="sm"
          aria-label="Sort specialists"
          className="min-w-[180px] sm:min-w-[215px]"
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <ArrowUpDown
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <SelectValue placeholder="Sort specialists" />
          </div>
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          {DOCTOR_SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
