"use client";

import * as React from "react";

export interface ChartTooltipSeriesItem {
  name?: string | number;
  value?: number | string | ReadonlyArray<number | string>;
  color?: string;
  dataKey?: unknown;
  payload?: Record<string, unknown>;
}

export interface ChartTooltipProps {
  active?: boolean;
  label?: React.ReactNode;
  payload?: ReadonlyArray<ChartTooltipSeriesItem>;
  labelFormatter?: (label: React.ReactNode) => string;
  valueFormatter?: (
    value: number | string,
    seriesName: string,
    rawPayload?: Record<string, unknown>
  ) => string;
  extraContent?: (rawPayload?: Record<string, unknown>) => React.ReactNode;
}

/**
 * Semantic light/dark-mode tooltip overlay for Recharts.
 * Guards against undefined/NaN values so clinical & financial numbers stay accurate.
 */
export function ChartTooltip({
  active,
  label,
  payload,
  labelFormatter,
  valueFormatter,
  extraContent,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const firstRaw = payload[0]?.payload;
  const heading = labelFormatter
    ? labelFormatter(label)
    : label !== undefined && label !== null
      ? String(label)
      : typeof firstRaw?.label === "string"
        ? firstRaw.label
        : "";

  return (
    <div className="min-w-[170px] rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs text-popover-foreground shadow-md">
      {heading ? (
        <p className="mb-1.5 border-b border-border/70 pb-1 font-heading font-semibold text-foreground">
          {heading}
        </p>
      ) : null}

      <ul className="space-y-1">
        {payload.map((entry, idx) => {
          const seriesName =
            entry.name !== undefined ? String(entry.name) : "Value";
          const rawVal = Array.isArray(entry.value)
            ? (entry.value[0] ?? 0)
            : (entry.value ?? 0);

          if (
            typeof rawVal === "number" &&
            !Number.isFinite(rawVal)
          ) {
            return null;
          }

          const displayValue = valueFormatter
            ? valueFormatter(rawVal as number | string, seriesName, entry.payload)
            : String(rawVal);

          return (
            <li
              key={`${seriesName}-${idx}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="inline-block size-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: entry.color || "var(--color-primary)",
                  }}
                />
                <span>{seriesName}</span>
              </span>
              <span className="font-semibold text-foreground tabular-nums">
                {displayValue}
              </span>
            </li>
          );
        })}
      </ul>

      {extraContent ? (
        <div className="mt-1.5 border-t border-border/70 pt-1 text-[11px] text-muted-foreground">
          {extraContent(firstRaw)}
        </div>
      ) : null}
    </div>
  );
}
