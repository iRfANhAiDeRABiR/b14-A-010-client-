"use client";

import * as React from "react";
import { CalendarRange } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { paymentDateRangeSchema } from "@/features/payments/schemas/payment-filter.schema";
import type { PaymentDatePreset } from "@/features/payments/types/payment.types";
import {
  PAYMENT_DATE_PRESET_LABELS,
  resolveDateRangeFromPreset,
} from "@/features/payments/utils/payment-format.utils";

export interface PaymentDateFilterProps {
  preset: PaymentDatePreset;
  dateFrom?: string;
  dateTo?: string;
  onChange: (next: {
    datePreset: PaymentDatePreset;
    dateFrom?: string;
    dateTo?: string;
  }) => void;
}

export function PaymentDateFilter({
  preset,
  dateFrom,
  dateTo,
  onChange,
}: PaymentDateFilterProps) {
  const [customStart, setCustomStart] = React.useState(dateFrom ?? "");
  const [customEnd, setCustomEnd] = React.useState(dateTo ?? "");
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );

  const startInputId = React.useId();
  const endInputId = React.useId();

  const handlePresetChange = (nextPreset: PaymentDatePreset) => {
    setValidationError(null);
    if (nextPreset === "custom") {
      setCustomStart(dateFrom ?? "");
      setCustomEnd(dateTo ?? "");
      onChange({
        datePreset: "custom",
        dateFrom,
        dateTo,
      });
      return;
    }

    const resolved = resolveDateRangeFromPreset(nextPreset);
    onChange({
      datePreset: nextPreset,
      dateFrom: resolved.dateFrom,
      dateTo: resolved.dateTo,
    });
  };

  const handleApplyCustom = () => {
    const startClean = customStart.trim() || undefined;
    const endClean = customEnd.trim() || undefined;

    const checked = paymentDateRangeSchema.safeParse({
      dateFrom: startClean,
      dateTo: endClean,
    });

    if (!checked.success) {
      setValidationError(
        checked.error.issues[0]?.message ?? "Please select a valid date range."
      );
      return;
    }

    setValidationError(null);
    onChange({
      datePreset: "custom",
      dateFrom: startClean,
      dateTo: endClean,
    });
  };

  const handleResetCustom = () => {
    setCustomStart("");
    setCustomEnd("");
    setValidationError(null);
    onChange({
      datePreset: "all",
      dateFrom: undefined,
      dateTo: undefined,
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <CalendarRange
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <Select
          value={preset}
          onValueChange={(value) =>
            handlePresetChange(value as PaymentDatePreset)
          }
        >
          <SelectTrigger aria-label="Filter transactions by date range" className="w-full">
            <SelectValue placeholder="Date range" />
          </SelectTrigger>
          <SelectContent position="popper">
            {(Object.keys(PAYMENT_DATE_PRESET_LABELS) as PaymentDatePreset[]).map(
              (key) => (
                <SelectItem key={key} value={key}>
                  {PAYMENT_DATE_PRESET_LABELS[key]}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
      </div>

      {preset === "custom" ? (
        <div className="flex flex-wrap items-end gap-2.5 rounded-xl border border-border bg-muted/30 p-3">
          <div className="space-y-1">
            <Label htmlFor={startInputId} className="text-xs text-muted-foreground">
              Start Date
            </Label>
            <Input
              id={startInputId}
              type="date"
              value={customStart}
              onChange={(event) => {
                setCustomStart(event.target.value);
                setValidationError(null);
              }}
              className="h-9 w-38 text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor={endInputId} className="text-xs text-muted-foreground">
              End Date
            </Label>
            <Input
              id={endInputId}
              type="date"
              value={customEnd}
              onChange={(event) => {
                setCustomEnd(event.target.value);
                setValidationError(null);
              }}
              className="h-9 w-38 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={handleApplyCustom}>
              Apply Filter
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleResetCustom}
            >
              Reset
            </Button>
          </div>

          {validationError ? (
            <p role="alert" className="w-full text-xs font-medium text-destructive">
              {validationError}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
