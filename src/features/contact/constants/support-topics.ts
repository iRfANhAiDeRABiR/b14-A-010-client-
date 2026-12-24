export interface SupportTopicOption {
  slug: string;
  label: string;
}

export const OTHER_SUBJECT_SLUG = "other" as const;

export const SUPPORT_TOPIC_OPTIONS: readonly SupportTopicOption[] = [
  { slug: "appointment", label: "Appointment Booking" },
  { slug: "payment", label: "Payment and Billing" },
  { slug: "account", label: "Account and Login" },
  { slug: "doctor-registration", label: "Doctor Registration" },
  { slug: "doctor-verification", label: "Doctor Verification" },
  { slug: "technical", label: "Technical Support" },
  { slug: "records", label: "Prescription and Consultation Records" },
  { slug: "feedback", label: "Feedback and Suggestions" },
  { slug: OTHER_SUBJECT_SLUG, label: "Other" },
] as const;

const TOPIC_BY_SLUG = new Map<string, SupportTopicOption>(
  SUPPORT_TOPIC_OPTIONS.map((topic) => [topic.slug, topic])
);

const TOPIC_BY_LABEL_LOWER = new Map<string, SupportTopicOption>(
  SUPPORT_TOPIC_OPTIONS.map((topic) => [topic.label.toLowerCase(), topic])
);

/**
 * Safely maps a URL `?subject=` query parameter to a supported predefined subject slug.
 * Unknown or arbitrary query strings are ignored (returns empty string) so untrusted
 * query content is never injected into the form.
 */
export function resolveSupportTopicSlug(
  rawParam: string | null | undefined
): string {
  if (!rawParam) {
    return "";
  }

  const normalized = rawParam.trim().toLowerCase();
  if (!normalized) {
    return "";
  }

  const bySlug = TOPIC_BY_SLUG.get(normalized);
  if (bySlug) {
    return bySlug.slug;
  }

  const byLabel = TOPIC_BY_LABEL_LOWER.get(normalized);
  if (byLabel) {
    return byLabel.slug;
  }

  return "";
}

export function getSupportTopicLabel(slug: string): string | undefined {
  return TOPIC_BY_SLUG.get(slug)?.label;
}
