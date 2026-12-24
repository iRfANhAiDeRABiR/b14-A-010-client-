"use client";

export interface ChartLegendItem {
  key: string;
  label: string;
  value: number | string;
  percentage?: string;
  color: string;
  secondaryText?: string;
}

export interface ChartLegendProps {
  items: readonly ChartLegendItem[];
}

/**
 * Accessible textual & color legend so status/mode ratios remain readable
 * without relying purely on color cues.
 */
export function ChartLegend({ items }: ChartLegendProps) {
  return (
    <ul className="space-y-2 text-xs">
      {items.map((item) => (
        <li
          key={item.key}
          className="flex items-center justify-between gap-3 rounded-lg bg-muted/30 px-3 py-1.5"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate font-medium text-foreground">
              {item.label}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 tabular-nums">
            <span className="font-semibold text-foreground">{item.value}</span>
            {item.percentage ? (
              <span className="min-w-[44px] text-right text-muted-foreground">
                {item.percentage}
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
