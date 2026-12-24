import { z } from "zod";

const optionalUrlSchema = z.string().url().optional().or(z.literal(""));
const optionalEmailSchema = z.string().email().optional().or(z.literal(""));

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: optionalUrlSchema,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional().default(""),
  NEXT_PUBLIC_ENABLE_DEMO_DATA: z.string().optional().default("false"),
  NEXT_PUBLIC_PAYMENT_PROVIDER: z.string().optional().default("sslcommerz"),
  NEXT_PUBLIC_PAYMENT_ENVIRONMENT: z
    .enum(["sandbox", "live"])
    .optional()
    .default("sandbox"),
  NEXT_PUBLIC_SOCIAL_X_URL: optionalUrlSchema,
  NEXT_PUBLIC_SOCIAL_FACEBOOK_URL: optionalUrlSchema,
  NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL: optionalUrlSchema,
  NEXT_PUBLIC_SOCIAL_LINKEDIN_URL: optionalUrlSchema,
  NEXT_PUBLIC_SUPPORT_EMAIL: optionalEmailSchema,
  NEXT_PUBLIC_SUPPORT_PHONE: z.string().optional().default(""),
  NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY: z.string().optional().default(""),
  NEXT_PUBLIC_SUPPORT_HOURS: z.string().optional().default(""),
  NEXT_PUBLIC_OFFICE_ADDRESS: z.string().optional().default(""),
  NEXT_PUBLIC_OFFICE_CITY: z.string().optional().default(""),
  NEXT_PUBLIC_OFFICE_LAT: z.string().optional().default(""),
  NEXT_PUBLIC_OFFICE_LNG: z.string().optional().default(""),
});

const parsedPublicEnv = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  NEXT_PUBLIC_ENABLE_DEMO_DATA: process.env.NEXT_PUBLIC_ENABLE_DEMO_DATA,
  NEXT_PUBLIC_PAYMENT_PROVIDER: process.env.NEXT_PUBLIC_PAYMENT_PROVIDER,
  NEXT_PUBLIC_PAYMENT_ENVIRONMENT: process.env.NEXT_PUBLIC_PAYMENT_ENVIRONMENT,
  NEXT_PUBLIC_SOCIAL_X_URL: process.env.NEXT_PUBLIC_SOCIAL_X_URL,
  NEXT_PUBLIC_SOCIAL_FACEBOOK_URL: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL,
  NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL:
    process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL,
  NEXT_PUBLIC_SOCIAL_LINKEDIN_URL: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL,
  NEXT_PUBLIC_SUPPORT_EMAIL: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
  NEXT_PUBLIC_SUPPORT_PHONE: process.env.NEXT_PUBLIC_SUPPORT_PHONE,
  NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY:
    process.env.NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY,
  NEXT_PUBLIC_SUPPORT_HOURS: process.env.NEXT_PUBLIC_SUPPORT_HOURS,
  NEXT_PUBLIC_OFFICE_ADDRESS: process.env.NEXT_PUBLIC_OFFICE_ADDRESS,
  NEXT_PUBLIC_OFFICE_CITY: process.env.NEXT_PUBLIC_OFFICE_CITY,
  NEXT_PUBLIC_OFFICE_LAT: process.env.NEXT_PUBLIC_OFFICE_LAT,
  NEXT_PUBLIC_OFFICE_LNG: process.env.NEXT_PUBLIC_OFFICE_LNG,
});

const data = parsedPublicEnv.success ? parsedPublicEnv.data : null;

function parseOptionalCoord(
  raw: string | undefined,
  min: number,
  max: number
): number | undefined {
  if (!raw || !raw.trim()) {
    return undefined;
  }
  const num = Number(raw.trim());
  if (!Number.isFinite(num) || num < min || num > max) {
    return undefined;
  }
  return num;
}

export function isDevelopmentDemoModeEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_ENABLE_DEMO_DATA === "true"
  );
}

export const publicEnv = {
  appUrl: data?.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  googleClientId: data?.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
  enableDemoData: isDevelopmentDemoModeEnabled(),
  payment: {
    provider: data?.NEXT_PUBLIC_PAYMENT_PROVIDER || "sslcommerz",
    environment: (data?.NEXT_PUBLIC_PAYMENT_ENVIRONMENT || "sandbox") as
      | "sandbox"
      | "live",
  },
  socialUrls: {
    x: data?.NEXT_PUBLIC_SOCIAL_X_URL || null,
    facebook: data?.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL || null,
    instagram: data?.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL || null,
    linkedin: data?.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL || null,
  },
  contact: {
    supportEmail: data?.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || undefined,
    supportPhone: data?.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || undefined,
    supportPhoneDisplay:
      data?.NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY?.trim() || undefined,
    supportHours: data?.NEXT_PUBLIC_SUPPORT_HOURS?.trim() || undefined,
    officeAddress: data?.NEXT_PUBLIC_OFFICE_ADDRESS?.trim() || undefined,
    officeCity: data?.NEXT_PUBLIC_OFFICE_CITY?.trim() || undefined,
    officeLatitude: parseOptionalCoord(data?.NEXT_PUBLIC_OFFICE_LAT, -90, 90),
    officeLongitude: parseOptionalCoord(
      data?.NEXT_PUBLIC_OFFICE_LNG,
      -180,
      180
    ),
  },
} as const;

export function getServerApiOrigin(): string {
  const raw = process.env.API_ORIGIN || "http://localhost:5000";
  return raw.replace(/\/+$/, "");
}
