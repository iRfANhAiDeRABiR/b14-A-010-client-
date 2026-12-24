import { z } from "zod";

export const initiatePaymentResultSchema = z.object({
  paymentId: z.string().trim().min(1, "Missing payment identifier."),
  paymentReference: z.string().trim().min(1, "Missing payment reference."),
  gatewayUrl: z.string().trim().min(1, "Missing payment gateway URL."),
  expiresAt: z.string().nullable().optional(),
});

/**
 * Validates opaque payment references supplied via `/success?ref=...`, `/fail?ref=...`, `/cancel?ref=...`.
 * Rejects empty strings, whitespace, control chars, URL injection characters, or oversized values.
 */
export const paymentReferenceSchema = z
  .string()
  .trim()
  .min(3)
  .max(128)
  .regex(/^[A-Za-z0-9._-]+$/);

export function parseSafePaymentReference(
  raw: string | string[] | null | undefined
): string | null {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (typeof candidate !== "string") {
    return null;
  }
  const parsed = paymentReferenceSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}
