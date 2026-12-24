import { SSLCOMMERZ_ALLOWED_HOSTNAMES } from "@/constants/payments";
import type { PaymentGatewayEnvironment } from "@/features/payments/types/payment.types";
import { publicEnv } from "@/lib/env";

export interface GatewayUrlValidationResult {
  valid: boolean;
  url?: string;
  reason?: string;
}

/**
 * Strictly validates an external SSLCommerz hosted checkout URL returned by the backend.
 * - Requires valid absolute URL parsed via the standard URL API
 * - Requires `https:` scheme only (blocks http, javascript, data, vbscript, etc.)
 * - Rejects embedded username or password credentials
 * - Enforces exact hostname match against the configured SSLCommerz environment allowlist
 *   (no loose substring or wildcard matching)
 */
export function validateGatewayRedirectUrl(
  rawUrl: string | null | undefined,
  environment: PaymentGatewayEnvironment = publicEnv.payment.environment
): GatewayUrlValidationResult {
  if (!rawUrl || typeof rawUrl !== "string") {
    return {
      valid: false,
      reason: "Payment gateway redirect URL is missing.",
    };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048 || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return {
      valid: false,
      reason: "Payment gateway redirect URL is invalid.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      reason: "Payment gateway redirect URL could not be parsed.",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      valid: false,
      reason: "Payment gateway URL must use HTTPS.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      reason: "Payment gateway URL must not contain embedded credentials.",
    };
  }

  const allowedHosts = SSLCOMMERZ_ALLOWED_HOSTNAMES[environment];
  const normalizedHost = parsed.hostname.toLowerCase();

  if (!allowedHosts.includes(normalizedHost)) {
    return {
      valid: false,
      reason:
        "Payment gateway destination does not match the authorized SSLCommerz host.",
    };
  }

  return {
    valid: true,
    url: parsed.toString(),
  };
}

/**
 * Performs a full-page browser navigation to an already-validated SSLCommerz URL.
 * Exported as a mutable helper object so automated tests can spy on external redirection safely.
 */
export const gatewayNavigation = {
  redirect(validatedHttpsUrl: string): void {
    if (typeof window !== "undefined") {
      window.location.assign(validatedHttpsUrl);
    }
  },
};
