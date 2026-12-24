import { z } from "zod";

export const PUBLIC_REGISTRATION_ROLES = ["patient", "operator"] as const;

export const publicRoleSchema = z.enum(PUBLIC_REGISTRATION_ROLES, {
  message: "Please select Patient or Doctor / Provider.",
});

export const profileImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Profile image URL is required.")
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return (
          (parsed.protocol === "https:" || parsed.protocol === "http:") &&
          parsed.hostname.length > 0
        );
      } catch {
        return false;
      }
    },
    {
      message: "Please enter a valid HTTP or HTTPS image URL.",
    }
  );

export const registrationPasswordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.");

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const registerSchema = z
  .object({
    role: publicRoleSchema,
    name: z
      .string()
      .trim()
      .min(1, "Full name is required.")
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name must be 100 characters or fewer."),
    email: z
      .string()
      .trim()
      .min(1, "Email address is required.")
      .email("Please enter a valid email address."),
    profileImage: profileImageUrlSchema,
    password: registrationPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;

export interface PasswordRequirementStatus {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  isValid: boolean;
}

export function evaluatePasswordRequirements(
  password: string
): PasswordRequirementStatus {
  const minLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);

  return {
    minLength,
    hasUppercase,
    hasLowercase,
    isValid: minLength && hasUppercase && hasLowercase,
  };
}
