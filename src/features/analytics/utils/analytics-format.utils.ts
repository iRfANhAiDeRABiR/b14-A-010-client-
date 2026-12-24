import { SITE_CONFIG } from "@/constants/site";

export interface PeriodComparisonDisplay {
  text: string;
  direction: "up" | "down" | "neutral" | "new" | "unavailable";
  isPositiveOutcome: boolean | null;
}

/**
 * Computes genuine period-over-period comparisons while strictly handling
 * zero-previous baselines, null ratings, and polarity (e.g., fewer cancellations = good).
 */
export function formatNumericPeriodComparison(params: {
  current: number;
  previous: number | null | undefined;
  previousLabel?: string | null;
  higherIsPositive?: boolean;
}): PeriodComparisonDisplay {
  const {
    current,
    previous,
    previousLabel = "previous period",
    higherIsPositive = true,
  } = params;

  if (previous === null || previous === undefined || !Number.isFinite(previous)) {
    return {
      text: "",
      direction: "unavailable",
      isPositiveOutcome: null,
    };
  }

  if (previous === 0) {
    if (current > 0) {
      return {
        text: `New activity compared to ${previousLabel}`,
        direction: "new",
        isPositiveOutcome: higherIsPositive,
      };
    }
    return {
      text: `No change from ${previousLabel}`,
      direction: "neutral",
      isPositiveOutcome: null,
    };
  }

  const pct = ((current - previous) / previous) * 100;
  if (!Number.isFinite(pct) || Math.abs(pct) < 0.05) {
    return {
      text: `0% change from ${previousLabel}`,
      direction: "neutral",
      isPositiveOutcome: null,
    };
  }

  const rounded = Math.abs(pct).toFixed(1);
  const isUp = pct > 0;
  const arrow = isUp ? "↑" : "↓";

  return {
    text: `${arrow} ${rounded}% from ${previousLabel}`,
    direction: isUp ? "up" : "down",
    isPositiveOutcome: isUp ? higherIsPositive : !higherIsPositive,
  };
}

export function formatRatingPointComparison(params: {
  current: number | null | undefined;
  previous: number | null | undefined;
  previousLabel?: string | null;
}): PeriodComparisonDisplay {
  const { current, previous, previousLabel = "previous period" } = params;

  if (
    current === null ||
    current === undefined ||
    previous === null ||
    previous === undefined ||
    !Number.isFinite(current) ||
    !Number.isFinite(previous)
  ) {
    return {
      text: "",
      direction: "unavailable",
      isPositiveOutcome: null,
    };
  }

  const delta = current - previous;
  if (Math.abs(delta) < 0.05) {
    return {
      text: `Unchanged vs ${previousLabel}`,
      direction: "neutral",
      isPositiveOutcome: null,
    };
  }

  const prefix = delta > 0 ? "+" : "";
  return {
    text: `${prefix}${delta.toFixed(1)} rating pts vs ${previousLabel}`,
    direction: delta > 0 ? "up" : "down",
    isPositiveOutcome: delta > 0,
  };
}

export function formatCompactBdt(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "৳0";
  }

  if (Math.abs(amount) >= 1_000_000) {
    return `${SITE_CONFIG.currencySymbol}${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(amount) >= 1000) {
    const kVal = amount / 1000;
    return `${SITE_CONFIG.currencySymbol}${Number.isInteger(kVal) ? kVal.toFixed(0) : kVal.toFixed(1)}k`;
  }
  return `${SITE_CONFIG.currencySymbol}${Math.round(amount)}`;
}

export function calculateAveragePaymentAmount(
  totalVerifiedRevenue: number,
  paidTransactions: number
): number | null {
  if (
    !Number.isFinite(totalVerifiedRevenue) ||
    !Number.isFinite(paidTransactions) ||
    paidTransactions <= 0
  ) {
    return null;
  }
  return totalVerifiedRevenue / paidTransactions;
}

export function calculateCompletionRate(
  completed: number,
  total: number
): number | null {
  if (!Number.isFinite(completed) || !Number.isFinite(total) || total <= 0) {
    return null;
  }
  return (completed / total) * 100;
}
