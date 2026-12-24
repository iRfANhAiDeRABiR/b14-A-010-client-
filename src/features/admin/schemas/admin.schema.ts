import { z } from "zod";

export const changeUserRoleSchema = z.object({
  role: z.enum(["patient", "operator", "admin"], {
    message: "Please choose a valid CareSync user role.",
  }),
});

export const suspendUserSchema = z
  .object({
    presetReason: z.string().trim().min(1, "Please select a suspension reason."),
    explanation: z
      .string()
      .trim()
      .max(500, "Additional explanation must be 500 characters or fewer.")
      .optional(),
  })
  .superRefine((values, ctx) => {
    if (
      values.presetReason === "Other" &&
      (!values.explanation || values.explanation.trim().length < 5)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["explanation"],
        message:
          "Please provide a detailed explanation (at least 5 characters) when selecting Other.",
      });
    }
  });

export const approveDoctorSchema = z.object({
  reviewedProfile: z.literal(true, {
    message: "Please confirm you reviewed professional qualifications.",
  }),
  reviewedRegistration: z.literal(true, {
    message: "Please confirm you reviewed the medical registration details.",
  }),
  reviewedDocuments: z.literal(true, {
    message: "Please confirm you reviewed uploaded credential documents.",
  }),
});

export const rejectDoctorSchema = z.object({
  presetReason: z.string().trim().optional(),
  reason: z
    .string()
    .trim()
    .min(10, "Rejection reason must be at least 10 characters long.")
    .max(1000, "Rejection reason cannot exceed 1000 characters."),
});

export const verifyDoctorSchema = z.object({
  isVerified: z.boolean(),
  reason: z
    .string()
    .trim()
    .max(400, "Reason cannot exceed 400 characters.")
    .optional(),
});

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyDepartmentName(rawName: string): string {
  return rawName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const departmentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Department name must be at least 2 characters.")
    .max(80, "Department name cannot exceed 80 characters."),
  slug: z
    .string()
    .trim()
    .min(2, "Department slug is required.")
    .max(80, "Department slug cannot exceed 80 characters.")
    .regex(
      SLUG_REGEX,
      "Slug may only contain lowercase letters, numbers, and single hyphens."
    ),
  description: z
    .string()
    .trim()
    .min(10, "Please enter a short description of at least 10 characters.")
    .max(400, "Description cannot exceed 400 characters."),
  icon: z.string().trim().min(1, "Please select an icon for this department."),
  isActive: z.boolean(),
});

export type ChangeUserRoleFormValues = z.infer<typeof changeUserRoleSchema>;
export type SuspendUserFormValues = z.infer<typeof suspendUserSchema>;
export type ApproveDoctorFormValues = z.infer<typeof approveDoctorSchema>;
export type RejectDoctorFormValues = z.infer<typeof rejectDoctorSchema>;
export type VerifyDoctorFormValues = z.infer<typeof verifyDoctorSchema>;
export type DepartmentFormValues = z.infer<typeof departmentFormSchema>;
