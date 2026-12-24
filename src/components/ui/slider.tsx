"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

export interface SliderProps
  extends React.ComponentProps<typeof SliderPrimitive.Root> {
  thumbLabels?: string[];
}

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  ...props
}: SliderProps) {
  const thumbValues = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
          ? defaultValue
          : [min, max],
    [value, defaultValue, min, max]
  );

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute h-full bg-primary"
        />
      </SliderPrimitive.Track>
      {thumbValues.map((_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          aria-label={
            thumbLabels?.[index] ??
            (thumbValues.length > 1
              ? index === 0
                ? "Minimum value"
                : "Maximum value"
              : "Value")
          }
          className="block size-4 shrink-0 cursor-pointer rounded-full border-2 border-primary bg-card shadow-xs ring-ring/35 transition-[color,box-shadow,transform] outline-none hover:scale-105 hover:ring-4 focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-50 dark:bg-surface-elevated"
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
