"use client";

import { Star } from "lucide-react";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { RATING_FILTER_OPTIONS } from "@/constants/doctor-filters";
import { cn } from "@/lib/utils";

const ANY_RATING_VALUE = "__any__";

export interface RatingFilterProps {
  value?: number;
  onChange: (minRating: number | undefined) => void;
  idPrefix?: string;
}

export function RatingFilter({
  value,
  onChange,
  idPrefix = "rating",
}: RatingFilterProps) {
  const selectedValue = value !== undefined ? String(value) : ANY_RATING_VALUE;

  return (
    <fieldset className="space-y-1.5">
      <legend className="sr-only">Filter by minimum patient rating</legend>
      <RadioGroup
        value={selectedValue}
        onValueChange={(next) => {
          onChange(next === ANY_RATING_VALUE ? undefined : Number(next));
        }}
        className="gap-1.5"
      >
        {RATING_FILTER_OPTIONS.map((option) => {
          const itemValue =
            option.value === null ? ANY_RATING_VALUE : String(option.value);
          const itemId = `${idPrefix}-${option.value === null ? "any" : String(option.value).replace(".", "-")}`;
          const isSelected = selectedValue === itemValue;

          return (
            <label
              key={itemValue}
              htmlFor={itemId}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted/60",
                isSelected && "bg-accent/70 font-medium text-accent-foreground"
              )}
            >
              <RadioGroupItem id={itemId} value={itemValue} />
              {option.value !== null ? (
                <Star
                  className="size-3.5 shrink-0 fill-rating text-rating"
                  aria-hidden="true"
                />
              ) : null}
              <span>{option.label}</span>
            </label>
          );
        })}
      </RadioGroup>
    </fieldset>
  );
}
