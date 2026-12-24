import { z } from "zod";

export const PROFILE_FIELD_LIMITS = {
  NAME_MAX: 100,
  PHONE_MAX: 24,
  BIO_MAX: 800,
} as const;

export const AVATAR_UPLOAD_CONSTRAINTS = {
  MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
  MAX_SIZE_MB: 5,
  ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"] as const,
  ALLOWED_EXTENSIONS: [".jpg", ".jpeg", ".png", ".webp"] as const,
} as const;

const PHONE_CHAR_PATTERN = /^\+?[\d\s().-]+$/;

export const personalInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(
      PROFILE_FIELD_LIMITS.NAME_MAX,
      `Full name must be ${PROFILE_FIELD_LIMITS.NAME_MAX} characters or fewer.`
    ),
  phone: z
    .string()
    .trim()
    .max(
      PROFILE_FIELD_LIMITS.PHONE_MAX,
      `Phone number must be ${PROFILE_FIELD_LIMITS.PHONE_MAX} characters or fewer.`
    )
    .refine(
      (value) => {
        if (!value) {
          return true;
        }
        if (!PHONE_CHAR_PATTERN.test(value)) {
          return false;
        }
        const digitCount = value.replace(/\D/g, "").length;
        return digitCount >= 7 && digitCount <= 15;
      },
      {
        message:
          "Enter a valid phone number (e.g., +880 1712-345678 or 01712345678).",
      }
    ),
  bio: z
    .string()
    .refine((value) => value.trim().length <= PROFILE_FIELD_LIMITS.BIO_MAX, {
      message: `Biography must be ${PROFILE_FIELD_LIMITS.BIO_MAX} characters or fewer.`,
    }),
});

export type PersonalInfoFormValues = z.infer<typeof personalInfoSchema>;

export interface AvatarFileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateAvatarFile(file: File | null | undefined): AvatarFileValidationResult {
  if (!file) {
    return { valid: false, error: "Please select an image file." };
  }

  const mime = file.type.toLowerCase();
  const nameLower = file.name.toLowerCase();
  const hasAllowedExt = AVATAR_UPLOAD_CONSTRAINTS.ALLOWED_EXTENSIONS.some((ext) =>
    nameLower.endsWith(ext)
  );
  const hasAllowedMime = (
    AVATAR_UPLOAD_CONSTRAINTS.ALLOWED_MIME_TYPES as readonly string[]
  ).includes(mime);

  if (!hasAllowedMime || !hasAllowedExt) {
    return {
      valid: false,
      error: "Unsupported image format. Please choose a JPEG, PNG, or WebP file.",
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: "The selected image file appears to be empty." };
  }

  if (file.size > AVATAR_UPLOAD_CONSTRAINTS.MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image must be smaller than ${AVATAR_UPLOAD_CONSTRAINTS.MAX_SIZE_MB} MB.`,
    };
  }

  return { valid: true };
}
