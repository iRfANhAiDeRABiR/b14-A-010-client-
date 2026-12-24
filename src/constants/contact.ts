import { SITE_CONFIG } from "@/constants/site";
import type { SupportSchedule } from "@/features/contact/types/contact.types";
import { publicEnv } from "@/lib/env";

export interface EmergencyServiceInfo {
  id: string;
  name: string;
  number: string;
  telHref: string;
  description: string;
  authority: string;
  sourceUrl: string;
}

export interface ContactConfig {
  supportEmail?: string;
  supportPhone?: string;
  supportPhoneDisplay?: string;
  supportHours?: string;
  supportSchedule?: SupportSchedule;
  supportTimezone: string;
  officeAddress?: string;
  officeCity?: string;
  officeLatitude?: number;
  officeLongitude?: number;
  mapLocationType: "office" | "clinics";
  emergencyHelpline: EmergencyServiceInfo;
  healthHelpline: EmergencyServiceInfo;
}

/**
 * Verified official Government of Bangladesh emergency & public health helplines.
 * Verified via official .gov.bd portals:
 * - National Emergency Service 999: https://www.999.gov.bd/
 * - DGHS Shastho Batayon 16263: https://16263.dghs.gov.bd/
 */
export const BANGLADESH_EMERGENCY_SERVICE: EmergencyServiceInfo = {
  id: "bd-999",
  name: "National Emergency Service",
  number: "999",
  telHref: "tel:999",
  description:
    "24/7 toll-free Police, Fire Service, and Emergency Ambulance helpline across Bangladesh.",
  authority: "Government of Bangladesh (Bangladesh Police)",
  sourceUrl: "https://www.999.gov.bd/",
};

export const BANGLADESH_HEALTH_HELPLINE: EmergencyServiceInfo = {
  id: "bd-16263",
  name: "Shastho Batayon (Health Helpline)",
  number: "16263",
  telHref: "tel:16263",
  description:
    "24/7 national health helpline offering MBBS doctor guidance, public hospital details, and ambulance info.",
  authority: "Directorate General of Health Services (DGHS)",
  sourceUrl: "https://16263.dghs.gov.bd/",
};

export function isValidCoordinatePair(
  latitude: number | undefined | null,
  longitude: number | undefined | null
): latitude is number {
  return (
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Normalizes a phone string into a safe `tel:` href (digits and optional leading `+` only).
 */
export function buildSafeTelHref(phone: string | undefined): string | null {
  if (!phone) {
    return null;
  }
  const cleaned = phone.trim().replace(/[^+\d]/g, "");
  if (cleaned.length < 3) {
    return null;
  }
  return `tel:${cleaned}`;
}

/**
 * Builds a validated HTTPS Google Maps driving directions URL from bounded coordinates
 * or an encoded public address. Never accepts unvalidated arbitrary external URLs.
 */
export function buildContactDirectionsUrl(location: {
  latitude?: number | null;
  longitude?: number | null;
  name?: string;
  address?: string;
  city?: string;
}): string | null {
  if (isValidCoordinatePair(location.latitude, location.longitude)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      `${location.latitude},${location.longitude}`
    )}`;
  }

  const addressParts = [location.name, location.address, location.city]
    .map((part) => part?.trim())
    .filter(Boolean);

  if (addressParts.length === 0) {
    return null;
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    addressParts.join(", ")
  )}`;
}

const hasConfiguredOffice = Boolean(
  publicEnv.contact.officeAddress &&
    isValidCoordinatePair(
      publicEnv.contact.officeLatitude,
      publicEnv.contact.officeLongitude
    )
);

export const CONTACT_CONFIG: ContactConfig = {
  supportEmail: publicEnv.contact.supportEmail,
  supportPhone: publicEnv.contact.supportPhone,
  supportPhoneDisplay:
    publicEnv.contact.supportPhoneDisplay ?? publicEnv.contact.supportPhone,
  supportHours: publicEnv.contact.supportHours,
  supportTimezone: SITE_CONFIG.timezone,
  officeAddress: publicEnv.contact.officeAddress,
  officeCity: publicEnv.contact.officeCity,
  officeLatitude: publicEnv.contact.officeLatitude,
  officeLongitude: publicEnv.contact.officeLongitude,
  mapLocationType: hasConfiguredOffice ? "office" : "clinics",
  emergencyHelpline: BANGLADESH_EMERGENCY_SERVICE,
  healthHelpline: BANGLADESH_HEALTH_HELPLINE,
};

export interface SupportHoursEvaluation {
  status: "open" | "outside" | "closed";
  label: string;
}

function parseMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
}

/**
 * Evaluates whether the current wall-clock time in the configured timezone (default Asia/Dhaka)
 * falls inside an explicitly configured support operating schedule.
 */
export function evaluateSupportHoursStatus(
  schedule: SupportSchedule,
  referenceDate: Date = new Date()
): SupportHoursEvaluation {
  const tz = schedule.timezone || SITE_CONFIG.timezone;

  let weekdayIndex = 0;
  let currentMinutes = 0;

  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(referenceDate);
    const weekdayStr = parts.find((p) => p.type === "weekday")?.value ?? "Sun";
    const hourStr = parts.find((p) => p.type === "hour")?.value ?? "0";
    const minStr = parts.find((p) => p.type === "minute")?.value ?? "0";

    const dayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    weekdayIndex = dayMap[weekdayStr] ?? 0;
    const h = Number.parseInt(hourStr, 10);
    const m = Number.parseInt(minStr, 10);
    currentMinutes = (h === 24 ? 0 : h) * 60 + m;
  } catch {
    const dhakaMs = referenceDate.getTime() + 6 * 60 * 60 * 1000;
    const d = new Date(dhakaMs);
    weekdayIndex = d.getUTCDay();
    currentMinutes = d.getUTCHours() * 60 + d.getUTCMinutes();
  }

  const todayConfig = schedule.days.find((d) => d.day === weekdayIndex);
  if (!todayConfig || todayConfig.closed) {
    return { status: "closed", label: "Closed today" };
  }

  const openMinutes = parseMinutes(todayConfig.open);
  const closeMinutes = parseMinutes(todayConfig.close);
  if (openMinutes === null || closeMinutes === null) {
    return { status: "outside", label: "Currently outside support hours" };
  }

  if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
    return { status: "open", label: "Available during support hours" };
  }

  return { status: "outside", label: "Currently outside support hours" };
}
