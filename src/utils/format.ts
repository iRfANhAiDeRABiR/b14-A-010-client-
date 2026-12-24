import { SITE_CONFIG } from "@/constants/site";

export interface FormatCurrencyOptions {
  currency?: string;
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  fallback?: string;
}

export function formatCurrency(
  value: number | string | null | undefined,
  options: FormatCurrencyOptions = {}
): string {
  const {
    currency = SITE_CONFIG.currency,
    locale = SITE_CONFIG.locale,
    minimumFractionDigits = 0,
    maximumFractionDigits = 2,
    fallback = "—",
  } = options;

  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  const numericValue =
    typeof value === "number" ? value : Number(String(value).replace(/,/g, ""));

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(numericValue);
  } catch {
    const formatted = new Intl.NumberFormat("en-US", {
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(numericValue);
    return `${SITE_CONFIG.currencySymbol}${formatted}`;
  }
}

function toValidDate(value: Date | string | number | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export interface FormatDateOptions extends Intl.DateTimeFormatOptions {
  locale?: string;
  fallback?: string;
}

export function formatDate(
  value: Date | string | number | null | undefined,
  options: FormatDateOptions = {}
): string {
  const {
    locale = "en-US",
    fallback = "—",
    timeZone = SITE_CONFIG.timezone,
    day = "numeric",
    month = "short",
    year = "numeric",
    ...rest
  } = options;

  const date = toValidDate(value);
  if (!date) {
    return fallback;
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      day,
      month,
      year,
      ...rest,
    }).format(date);
  } catch {
    return fallback;
  }
}

const TIME_ONLY_PATTERN = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;

export interface FormatTimeOptions extends Intl.DateTimeFormatOptions {
  locale?: string;
  fallback?: string;
}

export function formatTime(
  value: Date | string | number | null | undefined,
  options: FormatTimeOptions = {}
): string {
  const {
    locale = "en-US",
    fallback = "—",
    timeZone = SITE_CONFIG.timezone,
    hour = "numeric",
    minute = "2-digit",
    hour12 = true,
    ...rest
  } = options;

  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    const match = TIME_ONLY_PATTERN.exec(trimmed);
    if (match) {
      const hours = Number(match[1]);
      const minutes = Number(match[2]);
      const seconds = match[3] ? Number(match[3]) : 0;

      if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59 && seconds >= 0 && seconds <= 59) {
        const syntheticDate = new Date(Date.UTC(2026, 0, 1, hours, minutes, seconds));
        return new Intl.DateTimeFormat(locale, {
          timeZone: "UTC",
          hour,
          minute,
          hour12,
          ...rest,
        }).format(syntheticDate);
      }
      return fallback;
    }
  }

  const date = toValidDate(value);
  if (!date) {
    return fallback;
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      hour,
      minute,
      hour12,
      ...rest,
    }).format(date);
  } catch {
    return fallback;
  }
}

const HONORIFIC_PREFIXES = new Set([
  "dr",
  "dr.",
  "prof",
  "prof.",
  "mr",
  "mr.",
  "mrs",
  "mrs.",
  "ms",
  "ms.",
]);

export function getInitials(
  name: string | null | undefined,
  maxLength = 2
): string {
  if (!name || typeof name !== "string") {
    return "CS";
  }

  const rawParts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (rawParts.length === 0) {
    return "CS";
  }

  const meaningfulParts = rawParts.filter(
    (part) => !HONORIFIC_PREFIXES.has(part.toLowerCase())
  );

  const parts = meaningfulParts.length > 0 ? meaningfulParts : rawParts;

  if (parts.length === 1) {
    return parts[0].slice(0, Math.max(1, maxLength)).toUpperCase();
  }

  const initials =
    parts[0].charAt(0) + parts[parts.length - 1].charAt(0);

  return initials.slice(0, Math.max(1, maxLength)).toUpperCase();
}
