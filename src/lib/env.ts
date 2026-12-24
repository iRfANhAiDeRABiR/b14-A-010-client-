import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url()
    .optional()
    .or(z.literal("")),
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional().default(""),
});

const parsedPublicEnv = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
});

export const publicEnv = {
  appUrl:
    (parsedPublicEnv.success && parsedPublicEnv.data.NEXT_PUBLIC_APP_URL) ||
    "http://localhost:3000",
  googleClientId: parsedPublicEnv.success
    ? parsedPublicEnv.data.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    : "",
} as const;

export function getServerApiOrigin(): string {
  const raw = process.env.API_ORIGIN || "http://localhost:5000";
  return raw.replace(/\/+$/, "");
}
