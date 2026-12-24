import { z } from "zod";

const optionalUrlSchema = z.string().url().optional().or(z.literal(""));

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: optionalUrlSchema,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional().default(""),
  NEXT_PUBLIC_ENABLE_DEMO_DATA: z.string().optional().default("false"),
  NEXT_PUBLIC_SOCIAL_X_URL: optionalUrlSchema,
  NEXT_PUBLIC_SOCIAL_FACEBOOK_URL: optionalUrlSchema,
  NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL: optionalUrlSchema,
  NEXT_PUBLIC_SOCIAL_LINKEDIN_URL: optionalUrlSchema,
});

const parsedPublicEnv = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  NEXT_PUBLIC_ENABLE_DEMO_DATA: process.env.NEXT_PUBLIC_ENABLE_DEMO_DATA,
  NEXT_PUBLIC_SOCIAL_X_URL: process.env.NEXT_PUBLIC_SOCIAL_X_URL,
  NEXT_PUBLIC_SOCIAL_FACEBOOK_URL: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL,
  NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL,
  NEXT_PUBLIC_SOCIAL_LINKEDIN_URL: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL,
});

const data = parsedPublicEnv.success ? parsedPublicEnv.data : null;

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
  socialUrls: {
    x: data?.NEXT_PUBLIC_SOCIAL_X_URL || null,
    facebook: data?.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL || null,
    instagram: data?.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL || null,
    linkedin: data?.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL || null,
  },
} as const;

export function getServerApiOrigin(): string {
  const raw = process.env.API_ORIGIN || "http://localhost:5000";
  return raw.replace(/\/+$/, "");
}
