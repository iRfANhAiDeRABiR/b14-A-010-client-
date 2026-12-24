"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  locale?: string;
  className?: string;
}

function formatNumber(
  value: number,
  decimals: number,
  locale: string
): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function AnimatedCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  durationMs = 1200,
  locale = "en-US",
  className,
}: AnimatedCounterProps) {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const prefersReducedMotion = useReducedMotion();
  const containerRef = React.useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.25 });
  const hasAnimatedRef = React.useRef(false);

  const [animatedValue, setAnimatedValue] = React.useState<{
    target: number;
    current: number;
  }>({ target: safeTarget, current: safeTarget });

  React.useEffect(() => {
    if (prefersReducedMotion || safeTarget === 0) {
      return;
    }

    if (!isInView || hasAnimatedRef.current) {
      return;
    }

    hasAnimatedRef.current = true;
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = progress < 1 ? safeTarget * eased : safeTarget;

      setAnimatedValue({ target: safeTarget, current: next });

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isInView, prefersReducedMotion, safeTarget, durationMs]);

  const currentNumber =
    prefersReducedMotion ||
    safeTarget === 0 ||
    animatedValue.target !== safeTarget
      ? safeTarget
      : animatedValue.current;

  const finalFormatted = `${prefix}${formatNumber(safeTarget, decimals, locale)}${suffix}`;
  const currentFormatted = `${prefix}${formatNumber(currentNumber, decimals, locale)}${suffix}`;

  return (
    <span ref={containerRef} className={cn("tabular-nums", className)}>
      <span className="sr-only">{finalFormatted}</span>
      <span aria-hidden="true">{currentFormatted}</span>
    </span>
  );
}
