import { describe, expect, it } from "vitest";

import {
  BANGLADESH_EMERGENCY_SERVICE,
  BANGLADESH_HEALTH_HELPLINE,
  buildContactDirectionsUrl,
  buildSafeTelHref,
  evaluateSupportHoursStatus,
  isValidCoordinatePair,
} from "@/constants/contact";
import {
  OTHER_SUBJECT_SLUG,
  resolveSupportTopicSlug,
} from "@/features/contact/constants/support-topics";
import {
  CONTACT_FIELD_LIMITS,
  contactFormSchema,
  resolveSubmittedSubject,
} from "@/features/contact/schemas/contact.schema";
import type { SupportSchedule } from "@/features/contact/types/contact.types";

describe("Contact form Zod validation schema", () => {
  const validBase = {
    name: "Nadia Rahman",
    email: "nadia@example.com",
    subjectCategory: "appointment",
    customSubject: "",
    message: "I need assistance viewing my scheduled appointment.",
  };

  it("accepts valid predefined subjects and international Unicode names", () => {
    const result = contactFormSchema.safeParse({
      ...validBase,
      name: "ফারহানা রহমান — José Núñez",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(resolveSubmittedSubject(result.data)).toBe("Appointment Booking");
    }
  });

  it("rejects empty or whitespace-only name and invalid emails", () => {
    expect(
      contactFormSchema.safeParse({ ...validBase, name: "" }).success
    ).toBe(false);
    expect(
      contactFormSchema.safeParse({ ...validBase, name: "     " }).success
    ).toBe(false);
    expect(
      contactFormSchema.safeParse({ ...validBase, email: "not-an-email" })
        .success
    ).toBe(false);
  });

  it("validates predefined subjects, rejects unsupported slugs, and enforces custom subject when Other is selected", () => {
    expect(
      contactFormSchema.safeParse({ ...validBase, subjectCategory: "" }).success
    ).toBe(false);
    expect(
      contactFormSchema.safeParse({
        ...validBase,
        subjectCategory: "unsupported-topic",
      }).success
    ).toBe(false);

    // Other without customSubject -> rejected
    const missingCustom = contactFormSchema.safeParse({
      ...validBase,
      subjectCategory: OTHER_SUBJECT_SLUG,
      customSubject: "   ",
    });
    expect(missingCustom.success).toBe(false);

    // Other with valid customSubject -> accepted
    const validCustom = contactFormSchema.safeParse({
      ...validBase,
      subjectCategory: OTHER_SUBJECT_SLUG,
      customSubject: "Corporate clinic partnership inquiry",
    });
    expect(validCustom.success).toBe(true);
    if (validCustom.success) {
      expect(resolveSubmittedSubject(validCustom.data)).toBe(
        "Corporate clinic partnership inquiry"
      );
    }
  });

  it("rejects empty/whitespace messages, accepts exact max length, and rejects excessive messages", () => {
    expect(
      contactFormSchema.safeParse({ ...validBase, message: "" }).success
    ).toBe(false);
    expect(
      contactFormSchema.safeParse({ ...validBase, message: "   \n\t  " })
        .success
    ).toBe(false);

    const exactMax = "a".repeat(CONTACT_FIELD_LIMITS.MESSAGE_MAX);
    expect(
      contactFormSchema.safeParse({ ...validBase, message: exactMax }).success
    ).toBe(true);

    const tooLong = "a".repeat(CONTACT_FIELD_LIMITS.MESSAGE_MAX + 1);
    expect(
      contactFormSchema.safeParse({ ...validBase, message: tooLong }).success
    ).toBe(false);
  });
});

describe("Contact topics, verified emergency config, coordinates, and Asia/Dhaka support hours", () => {
  it("resolves known safe subject query parameters and ignores arbitrary unknown inputs", () => {
    expect(resolveSupportTopicSlug("appointment")).toBe("appointment");
    expect(resolveSupportTopicSlug("PAYMENT")).toBe("payment");
    expect(resolveSupportTopicSlug("Technical Support")).toBe("technical");
    expect(resolveSupportTopicSlug("<script>alert(1)</script>")).toBe("");
    expect(resolveSupportTopicSlug("unknown-param")).toBe("");
    expect(resolveSupportTopicSlug(null)).toBe("");
  });

  it("stores verified official Bangladesh emergency helpline links and sources", () => {
    expect(BANGLADESH_EMERGENCY_SERVICE.number).toBe("999");
    expect(BANGLADESH_EMERGENCY_SERVICE.telHref).toBe("tel:999");
    expect(BANGLADESH_EMERGENCY_SERVICE.sourceUrl).toMatch(/999\.gov\.bd/);

    expect(BANGLADESH_HEALTH_HELPLINE.number).toBe("16263");
    expect(BANGLADESH_HEALTH_HELPLINE.telHref).toBe("tel:16263");
    expect(BANGLADESH_HEALTH_HELPLINE.sourceUrl).toMatch(/16263\.dghs\.gov\.bd/);
  });

  it("validates coordinates, safe tel links, and builds Google Maps directions URLs", () => {
    expect(isValidCoordinatePair(23.8103, 90.4125)).toBe(true);
    expect(isValidCoordinatePair(95, 90)).toBe(false);
    expect(isValidCoordinatePair(23.8, -200)).toBe(false);

    expect(
      buildContactDirectionsUrl({
        latitude: 23.7925,
        longitude: 90.4078,
        name: "United Heart",
      })
    ).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=23.7925%2C90.4078"
    );

    expect(
      buildContactDirectionsUrl({
        latitude: 999,
        longitude: 999,
        address: "Gulshan-2",
        city: "Dhaka",
      })
    ).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=Gulshan-2%2C%20Dhaka"
    );

    expect(buildContactDirectionsUrl({})).toBeNull();
    expect(buildSafeTelHref("+880 1711-000000")).toBe("tel:+8801711000000");
    expect(buildSafeTelHref("ab")).toBeNull();
  });

  it("evaluates Asia/Dhaka support hours accurately across open, outside, and closed days", () => {
    const schedule: SupportSchedule = {
      timezone: "Asia/Dhaka",
      days: [
        { day: 0, label: "Sunday", open: "09:00", close: "18:00" },
        { day: 1, label: "Monday", open: "09:00", close: "18:00" },
        { day: 2, label: "Tuesday", open: "09:00", close: "18:00" },
        { day: 3, label: "Wednesday", open: "09:00", close: "18:00" },
        { day: 4, label: "Thursday", open: "09:00", close: "18:00" },
        { day: 5, label: "Friday", open: "09:00", close: "18:00", closed: true },
        { day: 6, label: "Saturday", open: "10:00", close: "16:00" },
      ],
    };

    // Thursday 10:30 AM Asia/Dhaka -> Open
    expect(
      evaluateSupportHoursStatus(
        schedule,
        new Date("2026-12-24T10:30:00+06:00")
      )
    ).toEqual({ status: "open", label: "Available during support hours" });

    // Thursday 9:00 PM Asia/Dhaka -> Outside hours
    expect(
      evaluateSupportHoursStatus(
        schedule,
        new Date("2026-12-24T21:00:00+06:00")
      )
    ).toEqual({
      status: "outside",
      label: "Currently outside support hours",
    });

    // Friday 11:00 AM Asia/Dhaka -> Closed day
    expect(
      evaluateSupportHoursStatus(
        schedule,
        new Date("2026-12-25T11:00:00+06:00")
      )
    ).toEqual({ status: "closed", label: "Closed today" });
  });
});
