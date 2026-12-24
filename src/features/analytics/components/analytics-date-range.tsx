"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { analyticsCustomRangeSchema } from "@/features/analytics/schemas/analytics-filter.schema";
import { getDhakaTodayDateString } from "@/features/schedule/utils/schedule-date.utils";

export interface AnalyticsDateRangeProps {
  dateFrom?: string;
  dateTo?: string;
  onApply: (dateFrom: string, dateTo: string) => void;
  onReset: () => void;
}

export function AnalyticsDateRange({
  dateFrom,
  dateTo,
  onApply,
  onReset,
}: AnalyticsDateRangeProps) {
  const startId = React.useId();
  const endId = React.useId();
  const todayStr = getDhakaTodayDateString();

  const [draftFrom, setDraftFrom] = React.useState(dateFrom || todayStr);
  const [draftTo, setDraftTo] = React.useState(dateTo || todayStr);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = analyticsCustomRangeSchema.safeParse({
      dateFrom: draftFrom,
      dateTo: draftTo,
    });

    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? "Please select a valid date range."
      );
      return;
    }

    setErrorMessage(null);
    onApply(parsed.data.dateFrom, parsed.data.dateTo);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:flex-wrap sm:items-end"
    >
      <div className="space-y-1.5">
        <Label htmlFor={startId} className="text-xs font-medium">
          Start Date
        </Label>
        <Input
          id={startId}
          type="date"
          value={draftFrom}
          max={todayStr}
          onChange={(event) => {
            setDraftFrom(event.target.value);
            setErrorMessage(null);
          }}
          className="h-9 w-full text-xs sm:w-40"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={endId} className="text-xs font-medium">
          End Date
        </Label>
        <Input
          id={endId}
          type="date"
          value={draftTo}
          max={todayStr}
          onChange={(event) => {
            setDraftTo(event.target.value);
            setErrorMessage(null);
          }}
          className="h-9 w-full text-xs sm:w-40"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" className="h-9 px-4 text-xs">
          Apply Range
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setErrorMessage(null);
            onReset();
          }}
          className="h-9 px-3 text-xs"
        >
          Reset
        </Button>
      </div>

      {errorMessage ? (
        <p role="alert" className="w-full text-xs font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
