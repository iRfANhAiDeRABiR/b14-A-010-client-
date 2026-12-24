"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { DOCTOR_FEE_SLIDER_BOUNDS } from "@/constants/doctor-filters";
import { validateFeeRangeInputs } from "@/features/doctors/schemas/doctor-filter.schema";
import { formatFeeChipLabel } from "@/features/doctors/utils/doctor-query.utils";
import { formatCurrency } from "@/utils";

export interface FeeRangeFilterProps {
  minFee?: number;
  maxFee?: number;
  externalError?: string;
  onChange: (range: { minFee?: number; maxFee?: number }) => void;
  idPrefix?: string;
}

export function FeeRangeFilter({
  minFee,
  maxFee,
  externalError,
  onChange,
  idPrefix = "fee",
}: FeeRangeFilterProps) {
  const minPropStr = minFee !== undefined ? String(minFee) : "";
  const maxPropStr = maxFee !== undefined ? String(maxFee) : "";

  const [minText, setMinText] = React.useState(minPropStr);
  const [maxText, setMaxText] = React.useState(maxPropStr);
  const [syncedMinProp, setSyncedMinProp] = React.useState(minPropStr);
  const [syncedMaxProp, setSyncedMaxProp] = React.useState(maxPropStr);
  const [inlineError, setInlineError] = React.useState<string | undefined>(
    undefined
  );
  const [sliderDraft, setSliderDraft] = React.useState<[number, number] | null>(
    null
  );

  // Keep input fields aligned with committed URL/draft filter props
  if (minPropStr !== syncedMinProp || maxPropStr !== syncedMaxProp) {
    setSyncedMinProp(minPropStr);
    setSyncedMaxProp(maxPropStr);
    setMinText(minPropStr);
    setMaxText(maxPropStr);
    setInlineError(undefined);
    setSliderDraft(null);
  }

  const sliderMaxBound = Math.max(
    DOCTOR_FEE_SLIDER_BOUNDS.MAX,
    maxFee ?? 0,
    minFee ?? 0
  );

  const sliderValue: [number, number] = sliderDraft ?? [
    Math.min(
      Math.max(minFee ?? DOCTOR_FEE_SLIDER_BOUNDS.MIN, DOCTOR_FEE_SLIDER_BOUNDS.MIN),
      sliderMaxBound
    ),
    Math.min(
      Math.max(maxFee ?? sliderMaxBound, DOCTOR_FEE_SLIDER_BOUNDS.MIN),
      sliderMaxBound
    ),
  ];

  const activeError = inlineError ?? externalError;
  const hasFeeFilter =
    minFee !== undefined ||
    maxFee !== undefined ||
    minText.trim() !== "" ||
    maxText.trim() !== "" ||
    Boolean(externalError);

  const rangeSummaryLabel =
    sliderDraft !== null
      ? `${formatCurrency(sliderDraft[0])} – ${formatCurrency(sliderDraft[1])}`
      : minFee !== undefined || maxFee !== undefined
        ? formatFeeChipLabel(minFee, maxFee)
        : "Any fee";

  const commitTextInputs = (nextMinRaw: string, nextMaxRaw: string) => {
    const result = validateFeeRangeInputs(nextMinRaw, nextMaxRaw);

    if (!result.valid) {
      setInlineError(result.error);
      return;
    }

    setInlineError(undefined);
    onChange({
      minFee: result.minFee,
      maxFee: result.maxFee,
    });
  };

  const handleMinInputChange = (value: string) => {
    setMinText(value);
    setSliderDraft(null);
    const check = validateFeeRangeInputs(value, maxText);
    setInlineError(check.valid ? undefined : check.error);
  };

  const handleMaxInputChange = (value: string) => {
    setMaxText(value);
    setSliderDraft(null);
    const check = validateFeeRangeInputs(minText, value);
    setInlineError(check.valid ? undefined : check.error);
  };

  const handleSliderValueChange = (values: number[]) => {
    if (values.length < 2) {
      return;
    }
    const nextMin = values[0];
    const nextMax = values[1];
    setSliderDraft([nextMin, nextMax]);
    setMinText(nextMin > DOCTOR_FEE_SLIDER_BOUNDS.MIN ? String(nextMin) : "");
    setMaxText(nextMax < sliderMaxBound ? String(nextMax) : "");
    setInlineError(undefined);
  };

  const handleSliderCommit = (values: number[]) => {
    if (values.length < 2) {
      return;
    }
    const nextMin =
      values[0] > DOCTOR_FEE_SLIDER_BOUNDS.MIN ? values[0] : undefined;
    const nextMax = values[1] < sliderMaxBound ? values[1] : undefined;
    setSliderDraft(null);
    setInlineError(undefined);
    onChange({ minFee: nextMin, maxFee: nextMax });
  };

  const handleClearFee = () => {
    setMinText("");
    setMaxText("");
    setInlineError(undefined);
    setSliderDraft(null);
    onChange({ minFee: undefined, maxFee: undefined });
  };

  return (
    <fieldset className="space-y-3.5">
      <legend className="sr-only">Filter by consultation fee range in BDT</legend>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-muted-foreground">Selected range</span>
        <span className="font-semibold text-foreground">
          {rangeSummaryLabel}
        </span>
      </div>

      <div className="px-1 pt-1">
        <Slider
          min={DOCTOR_FEE_SLIDER_BOUNDS.MIN}
          max={sliderMaxBound}
          step={DOCTOR_FEE_SLIDER_BOUNDS.STEP}
          value={sliderValue}
          onValueChange={handleSliderValueChange}
          onValueCommit={handleSliderCommit}
          thumbLabels={[
            "Minimum consultation fee in BDT",
            "Maximum consultation fee in BDT",
          ]}
        />
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{formatCurrency(DOCTOR_FEE_SLIDER_BOUNDS.MIN)}</span>
          <span>{formatCurrency(sliderMaxBound)}+</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label
            htmlFor={`${idPrefix}-min`}
            className="block text-[11px] font-medium text-muted-foreground"
          >
            Min Fee (৳)
          </label>
          <Input
            id={`${idPrefix}-min`}
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            placeholder="0"
            value={minText}
            aria-invalid={Boolean(activeError)}
            onChange={(event) => handleMinInputChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitTextInputs(minText, maxText);
              }
            }}
            className="h-9 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`${idPrefix}-max`}
            className="block text-[11px] font-medium text-muted-foreground"
          >
            Max Fee (৳)
          </label>
          <Input
            id={`${idPrefix}-max`}
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            placeholder="Any"
            value={maxText}
            aria-invalid={Boolean(activeError)}
            onChange={(event) => handleMaxInputChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitTextInputs(minText, maxText);
              }
            }}
            className="h-9 text-sm"
          />
        </div>
      </div>

      {activeError ? (
        <p
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => commitTextInputs(minText, maxText)}
          className="h-8 flex-1 text-xs"
        >
          Apply Fee
        </Button>

        {hasFeeFilter ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearFee}
            className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            Clear
          </Button>
        ) : null}
      </div>
    </fieldset>
  );
}
