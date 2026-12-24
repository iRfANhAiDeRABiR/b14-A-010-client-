/**
 * Official SSLCommerz hosted checkout hostnames verified against
 * SSLCommerz v4 developer documentation.
 * Strictly matched by exact hostname (never loose substring matching).
 */
export const SSLCOMMERZ_ALLOWED_HOSTNAMES = {
  sandbox: ["sandbox.sslcommerz.com"] as readonly string[],
  live: ["securepay.sslcommerz.com"] as readonly string[],
} as const;

export const PAYMENT_VERIFICATION_POLLING = {
  INTERVAL_MS: 2500,
  MAX_ATTEMPTS: 8,
} as const;

export const PAYMENT_PROVIDER_DISPLAY = {
  sandbox: {
    name: "SSLCommerz Sandbox",
    badge: "Sandbox Payment",
    description:
      "Continue to the hosted SSLCommerz sandbox gateway to complete your appointment payment.",
    sandboxNotice:
      "This checkout is configured for SSLCommerz Sandbox payment testing. No real financial charge is processed.",
  },
  live: {
    name: "SSLCommerz Secure Checkout",
    badge: "Hosted Checkout",
    description:
      "Continue to the hosted SSLCommerz payment gateway to complete your appointment payment.",
    sandboxNotice: null,
  },
} as const;
