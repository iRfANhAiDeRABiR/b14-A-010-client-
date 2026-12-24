import { describe, expect, it } from "vitest";

import { canRoleAccessPath } from "@/features/auth/utils/auth.utils";
import { parseSafePaymentReference } from "@/features/payments/schemas/payment.schema";
import type { PaymentStatusRecord } from "@/features/payments/types/payment.types";
import { validateGatewayRedirectUrl } from "@/features/payments/utils/gateway-url.utils";
import {
  canRetryFromPaymentRecord,
  evaluateCheckoutEligibility,
  resolvePaymentResultView,
} from "@/features/payments/utils/payment-status.utils";

describe("SSLCommerz Gateway URL Security Validation", () => {
  it("allows official HTTPS sandbox.sslcommerz.com in sandbox mode and securepay.sslcommerz.com in live mode", () => {
    expect(
      validateGatewayRedirectUrl(
        "https://sandbox.sslcommerz.com/EasyCheckOut/testcde123456",
        "sandbox"
      ).valid
    ).toBe(true);

    expect(
      validateGatewayRedirectUrl(
        "https://securepay.sslcommerz.com/EasyCheckOut/livecde123456",
        "live"
      ).valid
    ).toBe(true);
  });

  it("rejects mismatched environments, HTTP, embedded credentials, spoofing hosts, and non-web schemes", () => {
    // Live URL rejected in sandbox mode & vice versa
    expect(
      validateGatewayRedirectUrl(
        "https://securepay.sslcommerz.com/EasyCheckOut/live",
        "sandbox"
      ).valid
    ).toBe(false);

    // HTTP rejected
    expect(
      validateGatewayRedirectUrl(
        "http://sandbox.sslcommerz.com/EasyCheckOut/test",
        "sandbox"
      ).valid
    ).toBe(false);

    // Host spoofing / substring attacks rejected
    expect(
      validateGatewayRedirectUrl(
        "https://sandbox.sslcommerz.com.evil.com/phish",
        "sandbox"
      ).valid
    ).toBe(false);
    expect(
      validateGatewayRedirectUrl(
        "https://evil.com/?next=https://sandbox.sslcommerz.com",
        "sandbox"
      ).valid
    ).toBe(false);

    // Embedded credentials rejected
    expect(
      validateGatewayRedirectUrl(
        "https://user:pass@sandbox.sslcommerz.com/EasyCheckOut/test",
        "sandbox"
      ).valid
    ).toBe(false);

    // Executable / malformed schemes rejected
    expect(
      validateGatewayRedirectUrl("javascript:alert(1)", "sandbox").valid
    ).toBe(false);
    expect(
      validateGatewayRedirectUrl("data:text/html,<script>", "sandbox").valid
    ).toBe(false);
    expect(validateGatewayRedirectUrl("not a url", "sandbox").valid).toBe(false);
  });
});

describe("Payment Reference Parsing, Eligibility, Result Reconciliation & Role Guards", () => {
  const baseRecord: PaymentStatusRecord = {
    paymentId: "pay-1",
    transactionId: "CS-SSL-1001",
    appointmentId: "apt-1",
    appointmentReference: "CS-APT-1001",
    paymentStatus: "Unpaid",
    gatewayStatus: "PENDING",
    appointmentStatus: "Pending",
    amount: 1200,
    currency: "BDT",
    canRetry: true,
    reservationExpiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
    serverTime: new Date().toISOString(),
  };

  it("validates safe opaque payment references and rejects injected or malformed values", () => {
    expect(parseSafePaymentReference("CS-REF-98A7F2")).toBe("CS-REF-98A7F2");
    expect(parseSafePaymentReference("   ")).toBeNull();
    expect(parseSafePaymentReference("a")).toBeNull();
    expect(parseSafePaymentReference("ref?paid=true")).toBeNull();
    expect(parseSafePaymentReference("<script>alert(1)</script>")).toBeNull();
  });

  it("evaluates all checkout eligibility cases accurately", () => {
    const now = Date.now();
    const baseAppointment = {
      id: "apt-1",
      appointmentReference: "CS-APT-1",
      slotId: "slot-1",
      doctor: { id: "doc-1", name: "Dr. Rahman" },
      appointmentStatus: "Pending" as const,
      paymentStatus: "Unpaid" as const,
      consultationProgress: "Pending" as const,
      consultationMode: "Online" as const,
      consultationFee: 1200,
      currency: "BDT",
      startAt: new Date(now + 86_400_000).toISOString(),
      endAt: new Date(now + 88_200_000).toISOString(),
      reservationExpiresAt: new Date(now + 300_000).toISOString(),
      serverTime: new Date(now).toISOString(),
    };

    expect(evaluateCheckoutEligibility(baseAppointment).status).toBe("valid");
    expect(
      evaluateCheckoutEligibility({
        ...baseAppointment,
        paymentStatus: "Paid",
        appointmentStatus: "Confirmed",
      }).status
    ).toBe("already_paid");
    expect(
      evaluateCheckoutEligibility({
        ...baseAppointment,
        appointmentStatus: "Cancelled",
      }).status
    ).toBe("cancelled");
    expect(
      evaluateCheckoutEligibility({
        ...baseAppointment,
        reservationExpiresAt: new Date(now - 5_000).toISOString(),
      }).status
    ).toBe("expired");
    expect(
      evaluateCheckoutEligibility(baseAppointment, {
        hasProcessingTransaction: true,
      }).status
    ).toBe("payment_processing");
  });

  it("reconciles backend payment truth across /success, /fail, and /cancel (Scenarios A-F & 11)", () => {
    // Paid + Confirmed shows success even when user lands on /fail
    expect(
      resolvePaymentResultView(
        {
          ...baseRecord,
          paymentStatus: "Paid",
          gatewayStatus: "SUCCESS",
          appointmentStatus: "Confirmed",
        },
        "fail"
      )
    ).toBe("verified_paid_confirmed");

    // Paid after reservation expiry MUST require reconciliation (never fake confirmed!)
    expect(
      resolvePaymentResultView(
        {
          ...baseRecord,
          paymentStatus: "Paid",
          gatewayStatus: "REQUIRES_RECONCILIATION",
          appointmentStatus: "Cancelled",
        },
        "success"
      )
    ).toBe("paid_requires_reconciliation");

    // Unpaid + FAILED shows failed even when user manually opens /success
    expect(
      resolvePaymentResultView(
        {
          ...baseRecord,
          paymentStatus: "Unpaid",
          gatewayStatus: "FAILED",
          appointmentStatus: "Pending",
        },
        "success"
      )
    ).toBe("failed");

    // Unpaid + PROCESSING shows verifying
    expect(
      resolvePaymentResultView(
        {
          ...baseRecord,
          paymentStatus: "Unpaid",
          gatewayStatus: "PROCESSING",
        },
        "success"
      )
    ).toBe("verifying");

    // Cancelled checkout with active hold stays cancelled (resumable), expired hold becomes expired
    expect(
      resolvePaymentResultView(
        { ...baseRecord, gatewayStatus: "CANCELLED" },
        "cancel"
      )
    ).toBe("cancelled");
    expect(
      canRetryFromPaymentRecord({ ...baseRecord, gatewayStatus: "CANCELLED" })
    ).toBe(true);

    expect(
      resolvePaymentResultView(
        {
          ...baseRecord,
          gatewayStatus: "CANCELLED",
          reservationExpiresAt: new Date(Date.now() - 10_000).toISOString(),
        },
        "cancel"
      )
    ).toBe("expired");
  });

  it("restricts /checkout/*, /success, /fail, and /cancel strictly to patient accounts", () => {
    for (const path of ["/checkout/apt-1", "/success", "/fail", "/cancel"]) {
      expect(canRoleAccessPath("patient", path)).toBe(true);
      expect(canRoleAccessPath("operator", path)).toBe(false);
      expect(canRoleAccessPath("admin", path)).toBe(false);
    }
  });
});
